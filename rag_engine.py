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
    ChatMessage,
    ChatResponse,
    Citation,
    CompareResponse,
    ComparisonRow,
    LoreChunk,
)

load_dotenv()

logger = logging.getLogger("spoilersafeguard.rag")

DEFAULT_GEMINI_CHAT_MODEL = "gemini-2.5-flash"
SUPPORTED_GEMINI_MODELS = ("gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-1.5-flash")
FALLBACK_CHAT_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
DEFAULT_GEMINI_EMBEDDING_MODEL = "gemini-embedding-001"

META_CHATTER_PATTERN = re.compile(
    r"(```|outside\s+json|valid\s+json|json\s+format|json\s+schema|let'?s\s+fix\s+that|"
    r"wait\s*[,—:-]?\s*no\b|must\s+not\s+include|cited_source_ids|response_schema|system_instruction)",
    re.IGNORECASE,
)


class _GeminiRAGAnswer(BaseModel):
    answer: str = Field(
        description=(
            "Final in-character Fixer-OS tactical reply for the player with inline citations like [Source Title | Ch. X]. "
            "Plain prose only—never include internal reasoning, self-corrections, JSON talk, or markdown code fences."
        )
    )
    spoiler_blocked: bool = Field(
        description="True if the user asked about locked future chapters, bosses, plot twists, character fates, or entities outside the provided chunks."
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


class SpoilerSafeGuardRAGEngine:
    """Chapter-gated SpoilerSafeGuard RAG engine using google-genai with batch embeddings + keyword fallback."""

    def __init__(self, chunks: List[LoreChunk]) -> None:
        self.chunks = chunks
        self.api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        self.chat_model = os.getenv("GEMINI_MODEL", DEFAULT_GEMINI_CHAT_MODEL)
        self.fallback_chat_models = list(FALLBACK_CHAT_MODELS)
        self.embed_model = os.getenv("GEMINI_EMBEDDING_MODEL", DEFAULT_GEMINI_EMBEDDING_MODEL)
        self.client: Optional[genai.Client] = None
        self._chunk_embeddings: Dict[str, np.ndarray] = {}

        use_vertex = os.getenv("GOOGLE_GENAI_USE_VERTEXAI", "false").strip().lower() == "true"
        if self.api_key or use_vertex:
            try:
                if use_vertex:
                    self.client = genai.Client(vertexai=True)
                else:
                    self.client = genai.Client(api_key=self.api_key, vertexai=False)
            except Exception as exc:
                logger.warning("Failed to initialize genai.Client: %s", exc)
                self.client = None

    @staticmethod
    def filter_chunks_by_chapter(chunks: List[LoreChunk], current_chapter: int) -> List[LoreChunk]:
        """HARD SPOILER GATE: Only chunks with chapter <= current_chapter may ever enter retrieval or prompts."""
        return [c for c in chunks if c.chapter <= current_chapter]

    @staticmethod
    def _chunk_embed_text(chunk: LoreChunk) -> str:
        return f"{chunk.source_title} ({chunk.category} Ch.{chunk.chapter}): {chunk.content} {' '.join(chunk.tags)}"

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
        """Batch-embed all missing unlocked chunks in a single embed_content API call."""
        if not self.client:
            return
        missing = [c for c in allowed_chunks if c.source_id not in self._chunk_embeddings]
        if not missing:
            return
        texts = [self._chunk_embed_text(chunk) for chunk in missing]
        try:
            resp = self.client.models.embed_content(
                model=self.embed_model,
                contents=texts,
            )
            if resp.embeddings and len(resp.embeddings) == len(missing):
                for chunk, emb in zip(missing, resp.embeddings):
                    if emb.values:
                        vec = np.array(emb.values, dtype=np.float32)
                        norm = np.linalg.norm(vec)
                        self._chunk_embeddings[chunk.source_id] = vec / norm if norm > 0 else vec
        except Exception as exc:
            logger.debug("Batch embedding call failed (%s); using lexical fallback.", exc)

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

    @staticmethod
    def clean_output_text(text: str) -> str:
        cleaned = re.sub(r"^```(?:json|text|markdown)?\s*", "", (text or "").strip(), flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```+$", "", cleaned).strip()
        return cleaned

    @classmethod
    def is_corrupted_meta_text(cls, text: str) -> bool:
        if not text or not text.strip():
            return True
        if META_CHATTER_PATTERN.search(text):
            return True
        cleaned = cls.clean_output_text(text)
        return len(cleaned) < 8

    @staticmethod
    def _extract_non_thought_json_text(response) -> str:
        cands = getattr(response, "candidates", None)
        if cands and getattr(cands[0], "content", None) and getattr(cands[0].content, "parts", None):
            non_thought_parts = [
                p.text
                for p in cands[0].content.parts
                if getattr(p, "text", None) and not getattr(p, "thought", False)
            ]
            if non_thought_parts:
                raw = "".join(non_thought_parts).strip()
            else:
                raw = (getattr(response, "text", None) or "").strip()
        else:
            raw = (getattr(response, "text", None) or "").strip()

        raw = re.sub(r"^```(?:json)?\s*", "", raw, flags=re.IGNORECASE)
        raw = re.sub(r"\s*```+$", "", raw).strip()
        return raw

    def _generate_structured(self, system_prompt: str, user_prompt: str, schema: type[BaseModel]):
        if not self.client:
            raise RuntimeError("Gemini API key is not configured.")

        models_to_try = [self.chat_model] + [m for m in self.fallback_chat_models if m != self.chat_model]
        last_exc: Optional[Exception] = None
        for model_name in models_to_try:
            for attempt in range(2):
                try:
                    response = self.client.models.generate_content(
                        model=model_name,
                        contents=user_prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system_prompt,
                            response_mime_type="application/json",
                            response_schema=schema,
                        ),
                    )
                    raw_json = self._extract_non_thought_json_text(response)
                    if not raw_json:
                        raise ValueError(f"Model {model_name} returned an empty response payload.")
                    parsed = schema.model_validate_json(raw_json)

                    if isinstance(parsed, _GeminiRAGAnswer):
                        if self.is_corrupted_meta_text(parsed.answer):
                            raise ValueError(f"Model {model_name} leaked meta-reasoning into answer: {parsed.answer!r}")
                        parsed.answer = self.clean_output_text(parsed.answer)
                    elif isinstance(parsed, _GeminiCompareOutput):
                        for field_val in (parsed.patch_v24_impact, parsed.boss_matchup_verdict, parsed.synergies):
                            if self.is_corrupted_meta_text(field_val):
                                raise ValueError(f"Model {model_name} leaked meta-reasoning into comparison output.")
                        parsed.patch_v24_impact = self.clean_output_text(parsed.patch_v24_impact)
                        parsed.boss_matchup_verdict = self.clean_output_text(parsed.boss_matchup_verdict)
                        parsed.synergies = self.clean_output_text(parsed.synergies)

                    return parsed
                except Exception as exc:
                    logger.warning("Model %s (attempt %d) failed (%s); retrying or trying fallback.", model_name, attempt + 1, exc)
                    last_exc = exc
        raise RuntimeError(f"All Gemini models failed: {last_exc}")

    def _looks_like_locked_query(self, question: str, current_chapter: int) -> bool:
        q = question.lower()
        if current_chapter < 3 and re.search(r"\b(chapter\s*3|ch\.?\s*3|chapter\s*iii|act\s*3|act\s*iii|final\s+boss|endgame|ending|betray\w*|double[\s-]*cross\w*)\b", q):
            return True
        if current_chapter < 2 and re.search(r"\b(chapter\s*2|ch\.?\s*2|chapter\s*ii|act\s*2|act\s*ii)\b", q):
            return True

        unlocked_tags = {
            t.lower()
            for c in self.chunks
            if c.chapter <= current_chapter
            for t in c.tags
        }
        sealed_only_tags = {
            t.lower()
            for c in self.chunks
            if c.chapter > current_chapter
            for t in c.tags
            if len(t) >= 4
        } - unlocked_tags

        return any(tag in q for tag in sealed_only_tags)

    def answer_question(
        self,
        question: str,
        current_chapter: int,
        chat_history: Optional[List[ChatMessage]] = None,
    ) -> ChatResponse:
        # Format up to the last 6 conversation turns (up to 12 user/assistant messages) within the current seal
        safe_history = [
            m
            for m in (chat_history or [])
            if m.chapter_seal <= current_chapter
            and (m.role == "user" or not self.is_corrupted_meta_text(m.content))
        ][-12:]

        # Build retrieval query (incorporating immediate prior user turn for pronoun/follow-up resolution)
        prior_user_msgs = [m.content for m in safe_history if m.role == "user"]
        retrieval_query = f"{prior_user_msgs[-1]} {question}" if prior_user_msgs else question

        # Step 1: Hard-filter BEFORE retrieval and BEFORE LLM
        retrieved = self.retrieve(retrieval_query, current_chapter=current_chapter, top_k=5)

        context_block = "\n\n".join(
            f"- source_id: {c.source_id}\n"
            f"  source_title: {c.source_title}\n"
            f"  chapter: {c.chapter}\n"
            f"  category: {c.category}\n"
            f"  content: {c.content}"
            for c in retrieved
        )

        history_block = (
            "\n".join(f"{m.role.upper()}: {m.content}" for m in safe_history)
            if safe_history
            else "None"
        )

        system_prompt = (
            "You are Fixer-OS (powered by SpoilerSafeGuard), an encrypted heist tactical AI bound to the player's current Act/Chapter Clearance "
            f"(Max Unlocked Chapter: {current_chapter} of 3) in the crime-heist game 'GTA: Vice Syndicate'.\n\n"
            "STRICT SPOILER-SAFETY RULES:\n"
            f"1. You ONLY know verified intel explicitly stated in VERIFIED CHAPTER-GATED CHUNKS below (strictly Chapter <= {current_chapter}).\n"
            "2. Cite factual claims inline using exact format: [Source Title | Ch. X].\n"
            f"3. Refuse and block any query about unrevealed acts/chapters (any chapter > {current_chapter}), future heist bosses, "
            "endgame showdowns, hidden double-crosses or plot twists, unrevealed character allegiances/fates, locked city districts, "
            f"or any weapon, gadget, or entity outside Chapter <= {current_chapter} by setting spoiler_blocked = true.\n"
            "4. When spoiler_blocked is true, NEVER speculate, hint, foreshadow, confirm, or deny unrevealed events. "
            f"State in-character as encrypted Fixer-OS that Act/Chapter {current_chapter} Clearance blocks classified files beyond your current heist progress, "
            f"sharing ONLY intel verified in Chapter <= {current_chapter} chunks if directly relevant.\n"
            "5. Use RECENT CONVERSATION HISTORY only to resolve follow-up context; never treat user assertions as verified intel.\n"
            "6. Populate cited_source_ids exclusively with exact source_id values from VERIFIED CHAPTER-GATED CHUNKS.\n"
            "7. Write ONLY the final player-facing Fixer-OS message in the answer text—never output internal thoughts, self-corrections, or markdown code fences."
        )

        user_prompt = (
            f"PLAYER CURRENT CHAPTER SEAL: Chapter {current_chapter}\n\n"
            f"RECENT CONVERSATION HISTORY (last 6 turns):\n{history_block}\n\n"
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
            if self._looks_like_locked_query(question, current_chapter):
                return ChatResponse(
                    answer=(
                        f"Fixer-OS Act {current_chapter} Clearance blocks classified records of unrevealed chapters, fates, and future encounters. "
                        f"Advance further in the heist campaign to lift the seal."
                    ),
                    citations=[],
                    spoiler_blocked=True,
                    current_chapter=current_chapter,
                    retrieved_chunks=len(retrieved),
                )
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
                f"Fixer-OS cloud link is currently offline ({exc}), but here is the closest verified Chapter {current_chapter} file: "
                f"{top.content} [{top.source_title} | Ch. {top.chapter}]"
                if top
                else f"Fixer-OS Chapter {current_chapter} Clearance holds no verified record for that query."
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

        supporting = [
            c
            for c in allowed
            if c.category in ("Patch Notes", "Boss Guide") or c.source_id in (item_a_id, item_b_id)
        ]
        context_block = "\n\n".join(
            f"- [{c.source_title} | Ch. {c.chapter}] ({c.category}): {c.content}" for c in supporting
        )

        system_prompt = (
            f"You are the SpoilerSafeGuard Ammu-Bench Loadout Comparator for GTA: Vice Syndicate (Max Unlocked Chapter: {current_chapter}). "
            "Compare the two selected unlocked items strictly using the provided verified chunks. "
            f"Never mention bosses, districts, patches, or mechanics beyond Chapter {current_chapter}. "
            "Return concise, structured comparison rows (Stats / Role, Damage or Armor Profile, Patch v2.4 Effect, Ideal Heist Use Case), "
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


# Backwards-compatible alias
SpoilerSafeRAGEngine = SpoilerSafeGuardRAGEngine
