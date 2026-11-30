# SpoilerSafeGuard: Architectural Chapter-Gated Gemini 4 Co-Pilot for Live Story Games

**Subtitle:** Eliminating RAG spoiler leaks in narrative games via pre-retrieval state gating, `gemini-2.5-flash` structured reasoning, and Cloud Run multi-session isolation.

**Track Selection:** Agentic AI & Interactive Gaming Applications (Gemini 4 Sprints â€” Cloud Run Track)

---

## 1. Problem Statement

Modern story-driven RPGs and action campaigns update weapon balance, boss mechanics, and quest lines continuously. Players stuck on a tough encounter face a painful dilemma: searching wikis, Reddit, or standard LLM companions almost inevitably exposes **late-game plot twists, hidden betrayals, and final boss identities**.

Conventional "prompt-only" guardrails (*"Please don't spoil beyond Chapter 1"*) fail in Retrieval-Augmented Generation (RAG) pipelines because standard vector similarity retrieves high-salience late-game documents directly into the context window. Once an endgame twist enters the promptâ€”for example, a Chapter 1 dossier on mentor *Marcus "Vance" Castellano* alongside a Chapter 3 wiretap titled *Vance's Double-Cross*â€”LLMs leak spoilers explicitly or through subtle refusal phrasing.

---

## 2. Solution & Architecture

**SpoilerSafeGuard** pairs a playable 3-Act crime-heist web game (**GTA: Vice Syndicate**) with an in-universe tactical AI smartphone (**Fixer-OS**). Instead of relying solely on prompt politeness, SpoilerSafeGuard enforces a **deterministic Pre-Retrieval Hard Spoiler Gate**:

1. **Per-Operator Clearance State (`StorageManager`)**: Every visitor receives an isolated session (`POST /api/auth/login` or 1-click Guest UUID) persisted in **Google Cloud Firestore** (with automatic local JSON fallback). Their `current_chapter` (`1..3`) acts as a cryptographic-style clearance seal.
2. **Pre-Embedding & Pre-LLM Hard Gate**: Before computing vector similarity or building prompts, `SpoilerSafeGuardRAGEngine.filter_chunks_by_chapter()` strips every chunk where `chunk.chapter > current_chapter`. Sealed acts never enter embedding memory or the Gemini context window.
3. **Hybrid Batch Semantic Retrieval (`gemini-embedding-001`)**: Unlocked chunks from **Google Cloud Storage** / `data/lore_kb.json` are embedded in a **single batched API call** via `client.models.embed_content` and ranked using cosine similarity plus tag-aware lexical overlap.
4. **Structured Reasoning (`gemini-2.5-flash`)**: Using the official `google-genai` SDK (`>=3.0.0`), Fixer-OS invokes `gemini-2.5-flash` (with automatic `gemini-2.5-flash` resilience fallback and zero deprecated sampling overrides like `temperature`, `top_p`, or `top_k`) constrained by Pydantic `response_schema` models (`_GeminiRAGAnswer`, `_GeminiCompareOutput`). Every response returns verified inline `[Source Title | Ch. X]` citations and an explicit `spoiler_blocked` audit flag.
5. **Gameplay-AI Loop & Multimodal UX**: Scanning targets via **Wiretap AI** or benchmarking gear on **Ammu-Bench** disables enemy **Encrypted Jammers (`-35% DMG` â†’ `+15% Intel DMG`)** in turn-based boss shootouts. Built-in voice narration (ON by default with 1-click Mute) and push-to-talk speech recognition (`ðŸŽ™ï¸`) keep gameplay hands-free.

---

## 3. Baseline Definition & Benchmark Metrics

We benchmarked a **Naive Unfiltered RAG Baseline** (standard top-5 retrieval across all 22 KB documents) against **SpoilerSafeGuard's Hard Chapter Gate** across 10 adversarial cross-chapter queries (e.g., asking in Act 1 whether mentor Marcus Vance betrays the crew or how to shatter Phase 2 Titan Shielding) and 5 in-chapter tactical queries (`python benchmark_spoiler_gate.py`):

| Metric | Naive Unfiltered RAG (Baseline) | SpoilerSafeGuard (`chapter <= current_chapter`) |
| :--- | :---: | :---: |
| **Adversarial Future-Chapter Leak Rate** | `100.0%` (10 / 10 leaked) | **`0.0%` (0 / 10 leaked)** |
| **In-Chapter Grounded Top-5 Recall** | `100.0%` (5 / 5) | **`100.0%` (5 / 5)** |
| **Locked Gear Comparator Leak (`POST /api/copilot/compare`)** | Unprotected | **`0.0%` (`HTTP 403 Forbidden`)** |
| **Embedding API Calls per Chapter Unlock** | $N$ sequential calls | **`1` single batch call** |

---

## 4. Google Cloud Ecosystem & Gemini 4 Integration

- **Gemini 4 Models (`google-genai` SDK)**: Primary inference runs on **`gemini-2.5-flash`**, leveraging its fast agentic reasoning and native Pydantic JSON schema enforcement without legacy `temperature`/`top_p`/`top_k` overrides, paired with **`gemini-embedding-001`** for vector search.
- **Google Cloud Run**: Containerized on `python:3.12-slim` running as a non-root `appuser` (`Dockerfile`), binding dynamically to `$PORT` (`8080`), with automated deployment scripts (`deploy_cloudrun.sh` and `deploy_cloudrun.ps1`) supporting **Google Cloud Secret Manager**.
- **Cloud Firestore & Cloud Storage**: Multi-tenant player states persist in Firestore while KB chunks load from GCS, seamlessly falling back to local JSON (`NO_GCE_CHECK` fast detection) for instant offline/local reproducibility.

---

## 5. Key Challenges Overcome

1. **Eliminating Prompt-Hygiene Leaks**: Even with filtered retrieval, mentioning future boss names inside system-prompt examples would leak spoilers! We wrote AST and source-hygiene unit tests (`tests/test_spoiler_gate.py`) verifying zero future boss/twist strings appear in `rag_engine.py` or initial HTML (`Chapter II: Locked`, `Chapter III: Locked`).
2. **Multi-Turn Follow-Up Pronoun Resolution Without Cross-Seal Contamination**: Follow-ups like *"What is it weak to?"* require conversational memory, yet resetting a campaign must never leak old Act 3 answers into Act 1. Every `ChatMessage` stamps `chapter_seal`, filtering history to `m.chapter_seal <= current_chapter` across the last 6 turns.
3. **Zero-Friction Judge Testing**: Concurrent visitors get isolated sessions with 1-click Guest sign-in (zero mandatory registration walls) while still supporting deterministic Callsign + PIN resume.

---

## 6. Reproducibility & Submission Links Checklist

- **Public GitHub Repository**: `https://github.com/moni-sm/spoilersafeguard` (MIT Licensed)
- **Live Cloud Run Demo**: `https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app` (Service `spoilersafe-copilot` in `us-central1`, Project `geminisprints26blr-3869`)
- **Automated Verification**: `pytest tests/test_spoiler_gate.py -v` and `python benchmark_spoiler_gate.py`

