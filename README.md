# SpoilerSafe Co-Pilot — Chronicles of Aethelgard

A full-stack, spoiler-safe AI gaming co-pilot integrated inside a playable 3-Chapter fantasy adventure (**Chronicles of Aethelgard**), built for the **Gemini 4 Sprints** hackathon.

## Key Features
- **Hard Chapter-Gated RAG (`chapter <= current_chapter`)**: All knowledge base chunks (Lore, Boss Guides, Patch v2.4 Notes, Equipment/Loadout Specs) are strictly filtered *before* semantic similarity and LLM prompting so future-chapter twists and bosses cannot leak.
- **Gemini Reasoning & Semantic Retrieval**: Powered by `google-genai` (`gemini-3.8-flash` for grounded Q&A and loadout comparisons, `gemini-embedding-001` for cosine-similarity retrieval with keyword fallback).
- **Playable 3-Chapter Adventure**: Progress through *Chapter 1: The Whispering Gate*, *Chapter 2: The Sunken Citadel*, and *Chapter 3: The Obsidian Throne* with interactive choices, boss encounters, and persistent chapter state.
- **Loadout Comparator**: Side-by-side comparison of unlocked gear with Patch v2.4 impacts, boss matchup verdicts, and synergies.
- **GCP + Local Fallbacks**: Supports Google Cloud Storage & Cloud Firestore with automatic local JSON fallback (`data/lore_kb.json` and `data/player_state.json`).

## Local Setup
1. Ensure `.env` is configured with `GEMINI_API_KEY`.
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the server:
   ```bash
   uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
4. Open `http://127.0.0.1:8000` in your browser.
