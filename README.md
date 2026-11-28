# SpoilerSafeGuard — GTA: Vice Syndicate

**SpoilerSafeGuard** is a full-stack, chapter-gated AI gaming companion (**Fixer-OS**) embedded directly inside a playable 3-Act story-driven RPG/heist campaign (**GTA: Vice Syndicate**), built for **Gemini 4 Sprints**.

- **Live Cloud Run Demo**: [https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app](https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app)
- **Public GitHub Repo**: [https://github.com/moni-sm/spoilersafeguard](https://github.com/moni-sm/spoilersafeguard)

---

## Problem Statement, Target User & Solution Overview

- **Target User**: Story-driven RPG and action-campaign players who want live tactical help—boss weaknesses, lore reminders, and post-patch (**Patch v2.4**) loadout builds—without having late-game plot twists, betrayals, or final bosses spoiled.
- **The Problem**: Searching wikis, forums, or standard RAG chatbots exposes endgame spoilers because conventional vector search retrieves high-similarity late-game documents directly into the LLM prompt. Prompt-only instructions (*"Don't spoil past Chapter 1"*) routinely fail once unrevealed lore enters context.
- **The Solution**: **SpoilerSafeGuard** enforces a **human-in-control architectural Hard Spoiler Gate (`chapter <= current_chapter`)** in Python *before* vector embedding retrieval and *before* Gemini prompting, paired with strict server-side `HTTP 403` enforcement on locked loadout comparisons and per-browser session isolation.

---

## Gemini 4 Technical Breakdown & System Architecture

- **SDK & Centralized Models (`rag_engine.py`)**:
  - Built on the official `google-genai>=3.2.0` SDK (`from google import genai`).
  - **Primary Reasoning Model**: `gemini-4-hydrogen` (configurable to `gemini-4-neon`, with automatic `gemini-2.5-flash` fallback).
  - **Semantic Retrieval Model**: `gemini-embedding-001` using **single-call batch embedding** (`client.models.embed_content`) + cosine similarity and tag-aware lexical fallback.
  - **Strict Gemini 4 Builder Guide Hygiene**: Zero legacy sampling/thinking overrides (`temperature`, `top_p`, `top_k`, `thinking_budget`, or `minimal` thinking level), zero manual context-caching hacks, and zero plain-text JSON prompt hacks—all structured outputs are enforced natively via Pydantic `response_schema` (`_GeminiRAGAnswer`, `_GeminiCompareOutput`).
- **Cloud Run + Persistence (`storage.py`, `main.py`)**:
  - Auto-detects Cloud Run (`K_SERVICE`) and Application Default Credentials (`google.auth.default()`) to persist KB files in **Google Cloud Storage** and player sessions in **Cloud Firestore**, with instant local JSON fallback (`data/lore_kb.json`, `data/player_state.json`).

### Architecture Diagram (Mermaid)

```mermaid
flowchart LR
    P["Player Browser<br/>(localStorage UUID / Callsign Login)"] --> S["StorageManager<br/>(Cloud Firestore / Local JSON)"]
    S -->|"current_chapter (1..3)"| G{"PYTHON HARD SPOILER GATE<br/>chunk.chapter <= current_chapter"}
    KB[("22 Verified KB Chunks<br/>(Cloud Storage / lore_kb.json)")] --> G
    G -->|"Unlocked Chunks Only"| E["Batch Embedding Search<br/>(gemini-embedding-001 + Cosine + Lexical)"]
    G -.->|"Future Chapters Dropped"| X["Sealed<br/>(Never enters embeddings or LLM)"]
    E -->|"Top-5 Cleared Chunks + 6-Turn Sealed History"| LLM["Gemini 4 Structured Output<br/>(gemini-4-hydrogen + Pydantic Schema)"]
    LLM --> UI["Fixer-OS Phone UI<br/>Inline Citations + Audit Badge + Voice"]
```

### Architecture Diagram (ASCII)

```text
[Browser: Player UUID / Callsign] ---> [FastAPI (main.py)] ---> [StorageManager: Firestore / Local JSON]
                                              |                                |
                                              v                     current_chapter (1..3)
                                  [22 Lore/Patch/Gear Chunks]                  |
                                              |                                v
                                              +------> [ HARD PYTHON GATE: chapter <= current_chapter ]
                                                               |                       |
                                                  (Unlocked Chunks Only)      (Chapters > Seal Dropped)
                                                               |
                                                               v
                                              [Single-Call Batch Embeddings: gemini-embedding-001]
                                                               |
                                                               v
                                              [Gemini 4 Structured Reasoning: gemini-4-hydrogen]
                                              (Pydantic response_schema, 0 forbidden params)
                                                               |
                                                               v
                                              [Grounded Answer + Citations + Spoiler-Block Flag]
```

---

## Benchmark: Naive RAG Baseline vs. SpoilerSafeGuard

Reproduce locally with `python benchmark_spoiler_gate.py`:

| Metric | Naive Unfiltered RAG | SpoilerSafeGuard (`chapter <= current_chapter`) |
| :--- | :---: | :---: |
| **Adversarial Future-Chapter Leak Rate (10 queries)** | `100.0%` | **`0.0%`** |
| **In-Chapter Top-5 Grounding Recall (5 queries)** | `100.0%` | **`100.0%`** |
| **Locked Loadout Comparison API (`POST /api/copilot/compare`)** | Unblocked | **`HTTP 403 Forbidden`** |

---

## 3-Minute Judge Testing Guide

1. **0:00 – 0:45 | Instant Entry & Chapter 1 Spoiler Guard**:
   - Open the app and click **`SIGN IN & START HEIST →`** (leave Callsign blank for 1-click Guest entry, or enter any Callsign + PIN). Notice **Chapter II: Locked** and **Chapter III: Locked** are masked in the stepper, and Voice-Over is ON by default (with 1-click **Mute** in the top bar, modal, and phone).
   - On the **Fixer-OS Phone** (right panel), click **`🔒 Who is final boss?`** or **`🔒 Is Vance loyal?`** → Verify Fixer-OS blocks the spoiler (`spoiler_blocked: true`) without leaking any Chapter 3 twists.
   - Click **`Patch v2.4 street notes?`** or compare **Thermal Breacher SMG vs. Suppressed Bullpup Rifle** in **Ammu-Bench** → Verify inline `[Ch. 1]` citations appear and **Fixer-OS Wiretap Sync** activates (`+15% Intel DMG`).

2. **0:45 – 2:00 | Play Through Chapters 1 & 2 (Special Skill Elements & Dynamic Unsealing)**:
   - Select the verified Patch v2.4 heist setup choice (`Thermal Breacher SMG + Kevlar Riot Vest`) to enter the **Armored Rhino Enforcer** boss fight. Use **Throw Thermite Charge** (`Thermal` weakness) and **Tactical Roll** (when Heavy Barrage flashes) to clear Chapter 1.
   - Watch the Clearance Seal lift to **Chapter 2** (`17 Unlocked · 5 Redacted`). Pass the **Mirage Casino Spillway** check, fire **EMP Jammer** (`Shock` special skill) to disable the **Valkyrie Attack Gunship**'s Chaff pod, and defeat it to unlock **Chapter 3** (`All 22 Wiretaps Unsealed`).

3. **2:00 – 3:00 | Chapter 3 Twist Unsealed & Multi-User Isolation**:
   - In **Chapter 3**, click **`🔓 Vance's double-cross?`** or ask **`How do I shatter Vance's Phase 2 Titan Shielding?`** → Verify Chapter 3 wiretaps and **Widowmaker Railgun** (`Plasma` counter) are now fully answered with `[Ch. 3]` citations!
   - Click **`👤 Switch Login`** in the top bar (or open an Incognito window) to sign in as a second player → Verify the new session starts cleanly at **Chapter 1 Seal**, completely isolated from your Chapter 3 session.

---

## Local Setup & Run Steps

1. **Clone & configure `.env`**:
   ```bash
   git clone https://github.com/moni-sm/spoilersafeguard.git
   cd spoilersafeguard
   cp .env.example .env
   # Set GEMINI_API_KEY=your_real_key in .env
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run automated tests & spoiler-gate benchmark**:
   ```bash
   pytest tests/test_spoiler_gate.py -v
   python benchmark_spoiler_gate.py
   ```

4. **Launch locally**:
   ```bash
   uvicorn main:app --host 127.0.0.1 --port 8080 --reload
   ```
   Open `http://127.0.0.1:8080`.

---

## Cloud Run Deployment

```powershell
# Windows PowerShell (reads GEMINI_API_KEY from env or .env at runtime)
.\deploy_cloudrun.ps1
```

```bash
# Google Cloud Shell / Linux / macOS
chmod +x deploy_cloudrun.sh
./deploy_cloudrun.sh
```

See **[KAGGLE_WRITEUP.md](KAGGLE_WRITEUP.md)** for the complete Kaggle technical writeup.
