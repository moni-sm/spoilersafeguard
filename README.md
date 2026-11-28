# SpoilerSafeGuard — GTA: Vice Syndicate

**SpoilerSafeGuard** is a full-stack, chapter-gated AI gaming companion (**Fixer-OS**) embedded directly inside a playable 3-Act crime-heist campaign (**GTA: Vice Syndicate**), built for **Gemini 4 Sprints**.

Concurrent players at different points in the campaign can ask tactical questions, benchmark loadouts against live **Street Tuning Patch v2.4** notes, and inspect lore clues—while an architectural **Hard Spoiler Gate (`chapter <= current_chapter`)** guarantees future acts, boss mechanics, and plot twists can never leak.

---

## Architecture: How the Hard Spoiler Gate Works

Unlike prompt-only guardrails that still retrieve future spoilers into context, SpoilerSafeGuard filters the knowledge base **before** embedding similarity and **before** constructing the LLM prompt:

```mermaid
flowchart LR
    P["Operator Session<br/>(Callsign + PIN / UUID)"] --> S["StorageManager<br/>(Firestore / Local JSON)"]
    S -->|"current_chapter (1..3)"| G{"HARD SPOILER GATE<br/>chunk.chapter <= current_chapter"}
    KB[("22 Verified KB Files<br/>(GCS / lore_kb.json)")] --> G
    G -->|"Unlocked Chunks Only"| E["Batch Semantic Search<br/>(gemini-embedding-001 + Cosine + Keyword)"]
    G -.->|"Future Acts Dropped"| X["Redacted<br/>(Never enters embeddings or prompt)"]
    E -->|"Top-5 Cleared Chunks + 6-Turn History"| LLM["Gemini Structured Reasoning<br/>(gemini-4-hydrogen -> gemini-2.5-flash)"]
    LLM --> UI["Fixer-OS Phone UI<br/>Inline Citations + Audit Badge + Voice-Over"]
```

---

## Key Features

- **Architectural Pre-Retrieval Spoiler Gate**: All 22 KB files (Heist Briefs, Boss Tactical Files, Street Patch v2.4 Notes, Ammu-Nation Specs) are hard-filtered by `chapter <= current_chapter` prior to vector search and LLM prompting. Comparing a locked firearm or armor rig via API returns `HTTP 403`.
- **Batch Semantic Search + Structured Citations**: Uses `google-genai` (`gemini-embedding-001` single-call batch embeddings + lexical hybrid scoring, and `gemini-4-hydrogen` with `gemini-2.5-flash` fallback) constrained via Pydantic JSON schemas with inline `[Source Title | Ch. X]` citations.
- **Playable 3-Act Heist Campaign + AI Synergy**:
  - **Act I**: *Southport Neon Docks* (2-Star shootout vs. Armored Rhino Enforcer)
  - **Act II**: *Mirage Casino Flooded Vault* (4-Star extraction vs. Valkyrie Attack Gunship)
  - **Act III**: *Eclipse Penthouse* (5-Star showdown & endgame double-cross)
  - Scanning targets on the in-game **Fixer-OS Phone** (`Wiretap AI` or `Ammu-Bench`) hacks enemy **Encrypted Jammers (`-35% DMG` → `+15% Intel DMG`)** and reveals boss elemental weak points.
- **Live Voice-Over Narration & Push-to-Talk Mic**: Voice narration is **ON by default** with speed controls (`1.0x–1.5x`), synced 1-click **Mute/Unmute** buttons across the Login Modal, Top HUD, and Fixer-OS Phone, plus `🎙️` speech-to-text input.
- **Multi-User Session Isolation & Cloud Run Ready**: Operator Callsign + PIN sign-in (`POST /api/auth/login`) and per-visitor UUIDs backed by **Google Cloud Firestore & Cloud Storage** with automatic zero-config local JSON fallback.

---

## 60-Second Judge Walkthrough

1. **Sign In & Pick Crew Identity**: Enter any Callsign (or click **⚡ Quick Guest Fill**), pick **Rico**, **Maya**, or **Dante**, and start **Act I** (`Clearance Seal: Max Chapter 1` — `9 Unlocked · 13 Redacted`).
2. **Test the Spoiler Gate in Act I**:
   - Click the preset **`🔒 Who is final boss?`** or **`🔒 Is Vance loyal?`** on the Fixer-OS Phone → Fixer-OS blocks the spoiler (`spoiler_blocked: true`) without hinting at Act 3 twists.
   - Ask **`What changed in Street Tuning Patch v2.4?`** or benchmark **Thermal Breacher SMG vs. Suppressed Bullpup Rifle** on **Ammu-Bench** → Grounded Act 1 citations unlock, and your **Fixer-OS Wiretap Sync** activates (`+15% Intel DMG`).
3. **Clear Acts I & II**: Pass the heist setup check, defeat the **Armored Rhino Enforcer** (Act I) and **Valkyrie Attack Gunship** (Act II), and watch the RAG Gate dynamically unseal Chapter 2 (`17/22`) and Chapter 3 (`22/22`) files.
4. **Verify Full Clearance & Session Isolation**:
   - In **Act III**, ask **`Why did Marcus Vance betray our crew?`** → Full wiretap dossier and **Widowmaker Railgun** counters are now unsealed with `[Ch. 3]` citations.
   - Click **`👤 Switch Login`** in the top bar and sign in under a new Callsign → Your new operator starts cleanly at **Chapter 1 Seal** while your first Callsign retains **Chapter 3** clearance.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, active Gemini models, KB chunk count, and GCS/Firestore/local storage status |
| `POST` | `/api/auth/login` | Deterministic Callsign + PIN login returning isolated `PlayerState` and unlocked gear |
| `GET` | `/api/state` | Fetch current chapter seal, scene, chat history, unlocked gear, and KB gate stats |
| `POST` | `/api/game/advance` | Advance scene / unlock next chapter seal upon clearing heist setups or boss shootouts |
| `POST` | `/api/game/reset` | Reset operator campaign back to Act I (`Chapter 1 Seal`) |
| `POST` | `/api/copilot/chat` | Chapter-gated RAG Q&A with 6-turn history, structured citations, and `spoiler_blocked` flag |
| `POST` | `/api/copilot/compare` | Ammu-Bench structured side-by-side gear comparison (`403` if either item exceeds chapter seal) |

---

## Local Setup & Testing

1. **Clone & configure environment**:
   ```bash
   git clone https://github.com/moni-sm/spoilersafeguard.git
   cd spoilersafeguard
   cp .env.example .env
   # Add your GEMINI_API_KEY inside .env
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run automated spoiler-gate & API tests**:
   ```bash
   pytest tests/test_spoiler_gate.py -v
   ```

4. **Start the server**:
   ```bash
   uvicorn main:app --host 127.0.0.1 --port 8080 --reload
   ```
   Open `http://127.0.0.1:8080` in your browser.

---

## Deploying to Google Cloud Run

With the [Google Cloud CLI](https://cloud.google.com/sdk) authenticated:

```powershell
.\deploy_cloudrun.ps1
```

Or via Docker locally:

```bash
docker build -t spoilersafeguard .
docker run -p 8080:8080 --env-file .env spoilersafeguard
```
