# SpoilerSafeGuard — GTA: Vice Syndicate

**SpoilerSafeGuard** is a full-stack, chapter-gated AI gaming companion (**Fixer-OS**) embedded directly inside a playable 3-Act story-driven RPG/heist campaign (**GTA: Vice Syndicate**), built for **Gemini 4 Sprints**.

- **Live Cloud Run Demo**: [https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app](https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app)
- **Public GitHub Repo**: [https://github.com/moni-sm/spoilersafeguard](https://github.com/moni-sm/spoilersafeguard)

---

## Problem Statement, Target User & Solution Overview

- **Target User**: Story-driven RPG and action-campaign players who want live tactical help—boss weaknesses, lore reminders, and post-patch (**Street Patch v2.4**) loadout builds—without having late-game plot twists, betrayals, or final bosses spoiled.
- **The Problem**: Searching wikis, forums, or standard RAG chatbots exposes endgame spoilers because conventional vector search retrieves high-similarity late-game documents directly into the LLM prompt. Prompt-only instructions (*"Don't spoil past Chapter 1"*) routinely fail once unrevealed lore enters context.
- **The Solution**: **SpoilerSafeGuard** enforces a **human-in-control architectural Hard Spoiler Gate (`chapter <= current_chapter`)** in Python *before* vector embedding retrieval and *before* Gemini prompting, paired with strict server-side `HTTP 403` enforcement on locked loadout comparisons and per-player Cloud Firestore session isolation.

---

## UI/UX, Voice & Gameplay Highlights

- **Zero-Scroll `100vh` Split-Screen Dashboard**: Engineered as a single-viewport desktop web app—the **Heist Operations Stage** (left) and **Fixer-OS AI Smartphone** (right) sit side-by-side with compact artwork + briefing cards so players never have to scroll down to reach choices or chat controls.
- **Progressive-Disclosure Combat HUD**: To keep story and heist-prep screens clean and distraction-free, the circular **GPS Radar**, **Health/Stamina bars**, **Equipped Firearm selector**, and **Armor Plates** stay hidden during narrative briefings and automatically appear **only during Boss Shootouts**.
- **Streamlined Welcome Modal & 1-Click Guest Play**: Choose from 3 crew specialists (**Rico Morales**, **Maya Lin**, or **Dante Cole**) and click **`▶ START HEIST`** immediately—leaving Callsign blank auto-generates an instant Guest session with zero login friction, while entering an optional **Callsign + PIN** saves and restores your exact Chapter Clearance across devices.
- **Voice-Over ON by Default + Synced 1-Click Mute & Push-to-Talk (`🎙️`)**:
  - Live voice narration starts **ON by default** (`1.0x–1.5x` speed selector) for briefings, AI answers, and loadout verdicts.
  - Synced 1-click **`🔊 Voice: ON` / `🔇 Muted`** buttons in the **Welcome Modal**, **Top HUD Bar**, and **Fixer-OS Phone Header** cancel active speech (`speechSynthesis.cancel()`) immediately, and clicking any `🔊 Listen` button while audio is playing stops playback.
  - Built-in **`🎙️` Push-to-Talk** speech recognition lets players speak questions directly into Fixer-OS.
- **Tactical Gameplay–AI Synergy**: Querying **Wiretap AI** or benchmarking gear in **Ammu-Bench** syncs chapter intel, disabling boss **Encrypted Jammers (`-35% DMG` → `+15% Intel DMG`)** and revealing elemental weaknesses (`Thermal` in Act I, `Shock` + `EMP Jammer` in Act II, `Plasma` in Act III).
- **Collapsible RAG Telemetry & Wire Log**: Live `RAG Gate` chunk counters (`9 Unlocked · 13 Redacted` → `17 Unlocked · 5 Redacted` → `All 22 Wiretaps Unsealed`) and the `Heist Wire Log` live inside an expandable **`📊 View RAG Gate Telemetry & Heist Wire Log`** drawer at the bottom of the stage.

---

## Gemini 4 Technical Breakdown & System Architecture

- **SDK & Centralized Models (`rag_engine.py`)**:
  - Built on the official `google-genai>=3.2.0` SDK (`from google import genai`).
  - **Primary Reasoning Model**: `gemini-4-hydrogen` (configurable to `gemini-4-neon`, with automatic `gemini-2.5-flash` fallback).
  - **Semantic Retrieval Model**: `gemini-embedding-001` using **single-call batch embedding** (`client.models.embed_content`) + cosine similarity and tag-aware lexical fallback.
  - **Strict Gemini 4 Builder Guide Hygiene**: Zero legacy sampling/thinking overrides (`temperature`, `top_p`, `top_k`, `thinking_budget`, or `minimal` thinking level), zero manual context-caching hacks, and zero plain-text JSON prompt hacks—all structured outputs are enforced natively via Pydantic `response_schema` (`_GeminiRAGAnswer`, `_GeminiCompareOutput`).
- **Cloud Run + Persistence (`storage.py`, `main.py`, `Dockerfile`)**:
  - Deployed on **Google Cloud Run** (`spoilersafe-copilot` in `us-central1`, non-root `appuser` container listening on `$PORT`).
  - Auto-detects Cloud Run (`K_SERVICE`) and Application Default Credentials (`google.auth.default()`) to persist player sessions in **Google Cloud Firestore** (`spoilersafeguard_sessions`) and load KB chunks from **Google Cloud Storage** / `data/lore_kb.json`, with instant local JSON fallback (`NO_GCE_CHECK` fast timeout guard).

### Architecture Diagram (Mermaid)

```mermaid
flowchart LR
    P["Player Browser<br/>(1-Click Guest UUID / Callsign + PIN)"] --> S["StorageManager<br/>(Cloud Firestore / Local JSON)"]
    S -->|"current_chapter (1..3)"| G{"PYTHON HARD SPOILER GATE<br/>chunk.chapter <= current_chapter"}
    KB[("22 Verified KB Chunks<br/>(Cloud Storage / lore_kb.json)")] --> G
    G -->|"Unlocked Chunks Only"| E["Batch Embedding Search<br/>(gemini-embedding-001 + Cosine + Lexical)"]
    G -.->|"Future Chapters Dropped"| X["Sealed<br/>(Never enters embeddings or LLM)"]
    E -->|"Top-5 Cleared Chunks + 6-Turn Sealed History"| LLM["Gemini 4 Structured Output<br/>(gemini-4-hydrogen + Pydantic Schema)"]
    LLM --> UI["Zero-Scroll Fixer-OS UI<br/>Citations + Audit Badge + Voice"]
```

### Architecture Diagram (ASCII)

```text
[Browser: 1-Click Guest / Callsign] ---> [FastAPI (main.py)] ---> [StorageManager: Firestore / Local JSON]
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

1. **0:00 – 0:45 | 1-Click Entry, Zero-Scroll Layout & Chapter 1 Spoiler Guard**:
   - Open [https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app](https://spoilersafe-copilot-xzrk6ewbbq-uc.a.run.app), pick a specialist, and click **`▶ START HEIST`** (leave Callsign blank for instant Guest entry, or enter any Callsign + PIN). Notice **Chapter II: Locked** and **Chapter III: Locked** are masked, the entire dashboard fits on one screen without scrolling, and Voice-Over is ON by default (click **`🔊 Voice: ON`** anywhere to mute/unmute).
   - On the **Fixer-OS Phone** (right panel), click **`🔒 Who is final boss?`** or **`🔒 Is Vance loyal?`** → Verify Fixer-OS blocks the spoiler (`spoiler_blocked: true`) without leaking any Chapter 3 twists.
   - Click **`Patch v2.4 street notes?`** or compare **Thermal Breacher SMG vs. Suppressed Bullpup Rifle** in **Ammu-Bench** → Verify inline `[Ch. 1]` citations appear and **Fixer-OS Wiretap Sync** turns green (`+15% Intel DMG`).

2. **0:45 – 2:00 | Play Through Chapters 1 & 2 (Progressive Combat HUD & Dynamic Unsealing)**:
   - Click the verified Patch v2.4 heist setup choice (`Thermal Breacher SMG + Kevlar Riot Vest`) to enter the **Armored Rhino Enforcer** boss shootout—notice the **Combat HUD** (Radar, HP/Stamina, Firearm selector, Armor Plates) automatically unfolds! Use **Throw Thermite Charge** (`Thermal` weakness) and **Tactical Roll** (when Heavy Barrage flashes) to clear Chapter 1.
   - Watch the Clearance Seal lift to **Chapter 2** (`17 Unlocked · 5 Redacted` inside `📊 View RAG Gate Telemetry`). Pass the **Mirage Casino Spillway** check, fire **EMP Jammer** (`Shock` special skill) to disable the **Valkyrie Attack Gunship**'s Chaff pod, and defeat it to unlock **Chapter 3** (`All 22 Wiretaps Unsealed`).

3. **2:00 – 3:00 | Chapter 3 Twist Unsealed & Multi-User Firestore Isolation**:
   - In **Chapter 3**, click **`🔓 Vance's double-cross?`** or ask **`How do I shatter Vance's Phase 2 Titan Shielding?`** → Verify Chapter 3 wiretaps and **Widowmaker Railgun** (`Plasma` counter) are now fully answered with `[Ch. 3]` citations!
   - Click **`👤 Switch Login`** in the top bar (or open an Incognito window) to sign in under a new Callsign → Verify the new session starts cleanly at **Chapter 1 Seal**, isolated in Cloud Firestore from your Chapter 3 session.

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, active Gemini models, KB chunk count, and Firestore/GCS/local storage status |
| `POST` | `/api/auth/login` | Deterministic Callsign + PIN login returning isolated `PlayerState` and unlocked gear |
| `GET` | `/api/state` | Fetch current chapter seal, scene, chat history, unlocked weapons/passives, and KB gate stats |
| `POST` | `/api/game/advance` | Advance scene / unlock next chapter seal upon clearing heist setups or boss shootouts |
| `POST` | `/api/game/reset` | Reset operator campaign back to Act I (`Chapter 1 Seal`) |
| `POST` | `/api/copilot/chat` | Chapter-gated RAG Q&A with 6-turn sealed history, structured citations, and `spoiler_blocked` flag |
| `POST` | `/api/copilot/compare` | Ammu-Bench structured side-by-side gear comparison (`403` if either item exceeds chapter seal) |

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

Deploys service `spoilersafe-copilot` to `us-central1` (`geminisprints26blr-3869`, port `8080`, `--allow-unauthenticated`), enabling required APIs and injecting `GEMINI_API_KEY` at runtime without baking `.env` into the image:

```powershell
# Windows PowerShell
.\deploy_cloudrun.ps1
```

```bash
# Google Cloud Shell / Linux / macOS
chmod +x deploy_cloudrun.sh
./deploy_cloudrun.sh
```

See **[KAGGLE_WRITEUP.md](KAGGLE_WRITEUP.md)** for the complete Kaggle technical writeup.
