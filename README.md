# SpoilerSafeGuard — GTA: Vice Syndicate

A full-stack, spoiler-safe AI gaming companion (**Fixer-OS**) integrated inside a playable 3-Act heist campaign (**GTA: Vice Syndicate**), built for the **Gemini 4 Sprints** hackathon.

## Key Features
- **Hard Chapter-Gated RAG (`chapter <= current_chapter`)**: All 22 knowledge base files (Heist Briefs, Boss Tactical Files, Street Tuning Patch v2.4 Notes, Ammu-Nation Specs) are strictly filtered *before* vector similarity and LLM prompting so future acts, double-crosses, and endgame kingpins cannot leak.
- **Gemini Reasoning & Batch Semantic Retrieval**: Powered by `google-genai` (`gemini-4-hydrogen` with `gemini-2.5-flash` fallback for grounded Q&A and loadout comparisons, `gemini-embedding-001` for single-call batch cosine-similarity retrieval with keyword fallback).
- **GTA-Style 3-Act Heist Campaign**: Progress through *Act I: Southport Neon Docks*, *Act II: Mirage Casino Vault*, and *Act III: Eclipse Penthouse* with operator login & identity dossiers, Wanted stars, circular GPS radar, tactical heist setup checks, and sequenced boss shootouts.
- **Voice-Over Narration & Push-to-Talk Mic**: Instant zero-latency auto voice-over for heist briefings and AI answers (with speed controls) plus push-to-talk speech input on the in-game Fixer-OS phone.
- **Multi-User Session Isolation & Cloud Run Ready**: Per-operator login (`POST /api/auth/login`) and `crypto.randomUUID()` session IDs backed by Cloud Firestore / GCS with automatic local JSON fallback.

## Local Setup
1. Open the `spoilersafeguard` folder and ensure `.env` is configured with `GEMINI_API_KEY`.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the test suite:
   ```bash
   pytest tests/test_spoiler_gate.py -v
   ```
4. Launch the server:
   ```bash
   uvicorn main:app --host 127.0.0.1 --port 8080 --reload
   ```
5. Open `http://127.0.0.1:8080` in your browser.
