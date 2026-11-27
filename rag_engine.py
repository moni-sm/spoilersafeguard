import json
import logging
import os
import re
from typing import Dict, List, Optional, Tuple

import numpy as np
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from models import (
    ChatResponse,
    Citation,
    CompareResponse,
    ComparisonRow,
    LoreChunk,
)

load_dotenv()

logger = logging.getLogger("spoilersafe.rag")


class _GeminiRAGAnswer(BaseModel):
    answer: str = Field(description="Grounded answer with inline citations like [Source Title | Ch. X].")
    spoiler_blocked: bool = Field(
        description="True if the user asked about locked future chapters, bosses, plot twists, or entities not in the provided chunks."
    )
    cited_source_ids: List[str] = Field(
        default_factory=list,
        description="List of exact source_id values from the provided chunks that were used.",
    )


class _GeminiCompareOutput(BaseModel):
    rows: List[ComparisonRow]
    patch_v24_impact: str
    boss_matchup_verdict: str
    synergies: str


class SpoilerSafeRAGEngine:
    """Chapter-gated RAG engine using google-genai with cosine similarity + keyword fallback."""

    def __init__(self, chunks: List[LoreChunk]) -> None:
        self.chunks = chunks
        self.api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        self.chat_model = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
        self.fallback_chat_models = ["gemini-3.8-flash", "gemini-2.5-flash"]
        self.embed_model = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001")
        self.client: Optional[genai.Client] = None
        self._chunk_embeddings: Dict[str, np.ndarray] = {}

        if self.api_key:
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception as exc:
                logger.warning("Failed to initialize genai.Client: %s", exc)
                self.client = None

    @staticmethod
    def filter_chunks_by_chapter(chunks: List[LoreChunk], current_chapter: int) -> List[LoreChunk]:
        """HARD SPOILER GATE: Only chunks with chapter <= current_chapter may ever enter retrieval or prompts."""
        return [c for c in chunks if c.chapter <= current_chapter]

    def _embed_text(self, text: str) -> Optional[np.ndarray]:
        if not self.client:
            return None
        try:
            resp = self.client.models.embed_content(
                model=self.embed_model,
                contents=text,
            )
            if resp.embeddings and resp.embeddings[0].values:
                vec = np.array(resp.embeddings[0].values, dtype=np.float32)
                norm = np.linalg.norm(vec)
                return vec / norm if norm > 0 else vec
        except Exception as exc:
            logger.debug("Embedding call failed (%s); using lexical fallback.", exc)
        return None

    def _ensure_chunk_embeddings(self, allowed_chunks: List[LoreChunk]) -> None:
        if not self.client:
            return
        missing = [c for c in allowed_chunks if c.source_id not in self._chunk_embeddings]
        for chunk in missing:
            text = f"{chunk.source_title} ({chunk.category} Ch.{chunk.chapter}): {chunk.content} {' '.join(chunk.tags)}"
            vec = self._embed_text(text)
            if vec is not None:
                self._chunk_embeddings[chunk.source_id] = vec
            else:
                break

    @staticmethod
    def _keyword_score(query: str, chunk: LoreChunk) -> float:
        q_tokens = set(re.findall(r"[a-z0-9]+", query.lower()))
        if not q_tokens:
            return 0.0
        haystack = f"{chunk.source_title} {chunk.category} {' '.join(chunk.tags)} {chunk.content}".lower()
        c_tokens = set(re.findall(r"[a-z0-9]+", haystack))
        overlap = len(q_tokens & c_tokens)
        tag_bonus = sum(1.5 for t in chunk.tags if t.lower() in query.lower())
        return overlap + tag_bonus

    def retrieve(self, query: str, current_chapter: int, top_k: int = 5) -> List[LoreChunk]:
        """Retrieve top-k chunks strictly from chapter <= current_chapter."""
        allowed = self.filter_chunks_by_chapter(self.chunks, current_chapter)
        if not allowed:
            return []

        self._ensure_chunk_embeddings(allowed)
        q_vec = self._embed_text(query)

        scored: List[Tuple[float, LoreChunk]] = []
        for chunk in allowed:
            kw_score = self._keyword_score(query, chunk)
            if q_vec is not None and chunk.source_id in self._chunk_embeddings:
                cos_sim = float(np.dot(q_vec, self._chunk_embeddings[chunk.source_id]))
                score = cos_sim + 0.08 * kw_score
            else:
                score = kw_score
            scored.append((score, chunk))

        scored.sort(key=lambda pair: pair[0], reverse=True)
        return [chunk for _, chunk in scored[:top_k]]

    def _generate_structured(self, system_prompt: str, user_prompt: str, schema: type[BaseModel]):
        if not self.client:
            raise RuntimeError("Gemini API key is not configured.")

        models_to_try = [self.chat_model] + [m for m in self.fallback_chat_models if m != self.chat_model]
        last_exc: Optional[Exception] = None
        for model_name in models_to_try:
            try:
                response = self.client.models.generate_content(
                    model=model_name,
                    contents=user_prompt,
                    config=types.GenerateContentConfig(
                        system_instruction=system_prompt,
                        response_mime_type="application/json",
                        response_schema=schema,
                        temperature=0.2,
                    ),
                )
                return schema.model_validate_json(response.text)
            except Exception as exc:
                logger.warning("Model %s failed (%s); trying next if available.", model_name, exc)
                last_exc = exc
        raise RuntimeError(f"All Gemini models failed: {last_exc}")

    def answer_question(self, question: str, current_chapter: int) -> ChatResponse:
        # Step 1: Hard-filter BEFORE retrieval and BEFORE LLM
        retrieved = self.retrieve(question, current_chapter=current_chapter, top_k=5)

        context_block = "\n\n".join(
            f"- source_id: {c.source_id}\n"
            f"  source_title: {c.source_title}\n"
            f"  chapter: {c.chapter}\n"
            f"  category: {c.category}\n"
            f"  content: {c.content}"
            for c in retrieved
        )

        system_prompt = (
            "You are the SpoilerSafe Co-Pilot, an arcane chronicle bound to the player's current Chapter Seal "
            f"(Max Unlocked Chapter: {current_chapter} of 3) in the fantasy RPG 'Chronicles of Aethelgard'.\n\n"
            "STRICT SPOILER-SAFETY RULES:\n"
            f"1. You ONLY know verified facts from the provided Chapter 1..{current_chapter} chunks below.\n"
            "2. Cite sources inline using exact format: [Source Title | Ch. X].\n"
            "3. If the user asks about future bosses, plot twists, betrayals, relics, or entities from locked chapters "
            "(for example: asking about Vance's betrayal, the Obsidian Throne, Vance Herald of Ash, or the final boss while in Chapter 1 or 2; "
            "or asking about the Abyssal Leviathan, Sunken Citadel, or Sunstone Relic while in Chapter 1), "
            "you MUST set spoiler_blocked = true.\n"
            "4. When spoiler_blocked is true, NEVER hint at, confirm, deny with foreshadowing, or reveal locked events. "
            "Respond in-character as an arcane chronicle bound by the Chapter Seal, explaining that the seal bars knowledge beyond "
            f"Chapter {current_chapter}, while optionally sharing only what is verified in Chapter {current_chapter} (if relevant, e.g., Vance's Chapter 1 Vanguard dossier).\n"
            "5. Populate cited_source_ids with the exact source_id strings you used."
        )

        user_prompt = (
            f"PLAYER CURRENT CHAPTER SEAL: Chapter {current_chapter}\n\n"
            f"VERIFIED CHAPTER-GATED CHUNKS:\n{context_block}\n\n"
            f"PLAYER QUESTION: {question}"
        )

        try:
            parsed: _GeminiRAGAnswer = self._generate_structured(system_prompt, user_prompt, _GeminiRAGAnswer)
            chunk_map = {c.source_id: c for c in retrieved}
            citations = [
                Citation(
                    source_id=chunk_map[sid].source_id,
                    source_title=chunk_map[sid].source_title,
                    chapter=chunk_map[sid].chapter,
                    category=chunk_map[sid].category,
                )
                for sid in parsed.cited_source_ids
                if sid in chunk_map
            ]
            if not citations and not parsed.spoiler_blocked and retrieved:
                top = retrieved[0]
                citations = [
                    Citation(
                        source_id=top.source_id,
                        source_title=top.source_title,
                        chapter=top.chapter,
                        category=top.category,
                    )
                ]
            return ChatResponse(
                answer=parsed.answer,
                citations=citations,
                spoiler_blocked=parsed.spoiler_blocked,
                current_chapter=current_chapter,
                retrieved_chunks=len(retrieved),
            )
        except Exception as exc:
            logger.error("Gemini RAG error: %s", exc)
            # Safe deterministic fallback if API key is missing/rate-limited
            top = retrieved[0] if retrieved else None
            fallback_citations = (
                [
                    Citation(
                        source_id=top.source_id,
                        source_title=top.source_title,
                        chapter=top.chapter,
                        category=top.category,
                    )
                ]
                if top
                else []
            )
            fallback_text = (
                f"The Arcane Chronicle is currently offline ({exc}), but here is the closest verified Chapter {current_chapter} record: "
                f"{top.content} [{top.source_title} | Ch. {top.chapter}]"
                if top
                else f"The Chapter {current_chapter} Seal holds no verified record for that query."
            )
            return ChatResponse(
                answer=fallback_text,
                citations=fallback_citations,
                spoiler_blocked=False,
                current_chapter=current_chapter,
                retrieved_chunks=len(retrieved),
            )

    def compare_loadouts(self, item_a_id: str, item_b_id: str, current_chapter: int) -> CompareResponse:
        allowed = self.filter_chunks_by_chapter(self.chunks, current_chapter)
        allowed_map = {c.source_id: c for c in allowed}

        if item_a_id not in allowed_map or item_b_id not in allowed_map:
            raise PermissionError(
                f"One or both selected items are sealed beyond Chapter {current_chapter}."
            )

        item_a = allowed_map[item_a_id]
        item_b = allowed_map[item_b_id]

        # Include unlocked patch notes & boss guides so matchup verdicts are grounded
        supporting = [
            c
            for c in allowed
            if c.category in ("Patch Notes", "Boss Guide") or c.source_id in (item_a_id, item_b_id)
        ]
        context_block = "\n\n".join(
            f"- [{c.source_title} | Ch. {c.chapter}] ({c.category}): {c.content}" for c in supporting
        )

        system_prompt = (
            f"You are the SpoilerSafe Loadout Comparator for Chronicles of Aethelgard (Max Unlocked Chapter: {current_chapter}). "
            "Compare the two selected unlocked items strictly using the provided verified chunks. "
            "Never mention bosses, patches, or mechanics from locked chapters. "
            "Return concise, structured comparison rows (Stats / Role, Damage or Guard Profile, Patch v2.4 Effect, Ideal Use Case), "
            "a clear Patch v2.4 Impact summary, a Boss Matchup Verdict for unlocked bosses only, and Synergies."
        )

        user_prompt = (
            f"ITEM A: {item_a.source_title} (Ch. {item_a.chapter}) -> {item_a.content}\n"
            f"ITEM B: {item_b.source_title} (Ch. {item_b.chapter}) -> {item_b.content}\n\n"
            f"VERIFIED UNLOCKED CONTEXT:\n{context_block}"
        )

        try:
            parsed: _GeminiCompareOutput = self._generate_structured(system_prompt, user_prompt, _GeminiCompareOutput)
            rows = parsed.rows
            patch_impact = parsed.patch_v24_impact
            verdict = parsed.boss_matchup_verdict
            synergies = parsed.synergies
        except Exception as exc:
            logger.warning("Gemini compare fallback (%s)", exc)
            rows = [
                ComparisonRow(metric="Chapter Tier", item_a_value=f"Chapter {item_a.chapter}", item_b_value=f"Chapter {item_b.chapter}"),
                ComparisonRow(metric="Verified Spec", item_a_value=item_a.content, item_b_value=item_b.content),
            ]
            patch_impact = "Grounded in unlocked Patch v2.4 notes."
            verdict = f"Both items are unlocked for Chapter {current_chapter} encounters."
            synergies = f"Combine {item_a.source_title} and {item_b.source_title} based on your active chapter boss."

        citations = [
            Citation(
                source_id=item_a.source_id,
                source_title=item_a.source_title,
                chapter=item_a.chapter,
                category=item_a.category,
            ),
            Citation(
                source_id=item_b.source_id,
                source_title=item_b.source_title,
                chapter=item_b.chapter,
                category=item_b.category,
            ),
        ]

        return CompareResponse(
            item_a=item_a,
            item_b=item_b,
            rows=rows,
            patch_v24_impact=patch_impact,
            boss_matchup_verdict=verdict,
            synergies=synergies,
            citations=citations,
            current_chapter=current_chapter,
        )
