# SpoilerSafeGuard — GTA: Vice Syndicate

**SpoilerSafeGuard** is a full-stack, chapter-gated AI gaming companion (**Fixer-OS**) embedded directly inside a playable 3-Act story-driven RPG/heist campaign (**GTA: Vice Syndicate**).

- **Public GitHub Repo**: [https://github.com/moni-sm/spoilersafeguard](https://github.com/moni-sm/spoilersafeguard)

---

## Problem Statement, Target User & Solution Overview

- **Target User**: Story-driven RPG and action-campaign players who want live tactical help—boss weaknesses, lore reminders, and post-patch (**Street Patch v2.4**) loadout builds—without having late-game plot twists, betrayals, or final bosses spoiled.
- **The Problem**: Searching wikis, forums, or standard RAG chatbots exposes endgame spoilers because conventional vector search retrieves high-similarity late-game documents directly into the LLM prompt. Prompt-only instructions (*"Don't spoil past Chapter 1"*) routinely fail once unrevealed lore enters context.
- **The Solution**: **SpoilerSafeGuard** enforces a **human-in-control architectural Hard Spoiler Gate (`chapter <= current_chapter`)** in Python *before* vector embedding retrieval and *before* Gemini prompting, paired with strict server-side `HTTP 403` enforcement on locked loadout comparisons and per-player session isolation.

---

## UI/UX, Voice & Gameplay Highlights

- **Zero-Scroll `100vh` Split-Screen Dashboard**: The **Heist Operations Stage** (left) and **Fixer-OS AI Smartphone** (right) sit side-by-side so players never scroll to reach choices or chat controls.
- **Progressive-Disclosure Combat HUD**: GPS Radar, Health/Stamina bars, Firearm selector, and Armor Plates stay hidden during narrative briefings and appear **only during Boss Shootouts**.
- **Streamlined Welcome Modal & 1-Click Guest Play**: Choose from 3 crew specialists (**Rico Morales**, **Maya Lin**, or **Dante Cole**) — leaving Callsign blank auto-generates an instant Guest session, while entering a **Callsign + PIN** saves and restores your Chapter Clearance.
- **Voice-Over ON by Default + Push-to-Talk**: Live voice narration with 1-click mute across the entire UI, plus built-in 🎙️ Push-to-Talk speech recognition to speak questions directly into Fixer-OS.
- **Tactical Gameplay–AI Synergy**: Querying **Wiretap AI** or benchmarking gear in **Ammu-Bench** syncs chapter intel and reveals elemental weaknesses (`Thermal` → `Shock` → `Plasma` across Acts).
- **Collapsible RAG Telemetry & Wire Log**: Live RAG Gate chunk counters and Heist Wire Log inside an expandable drawer at the bottom of the stage.

---

## Technical Architecture

- **Stack**: FastAPI + Uvicorn backend, vanilla JS/HTML/CSS frontend, `google-genai>=3.2.0` SDK
- **Primary Model**: `gemini-2.5-flash` (configurable via `GEMINI_MODEL` env var)
- **Embedding Model**: `gemini-embedding-001` — single-call batch embedding + cosine similarity + tag-aware lexical fallback
- **Structured Output**: All LLM responses enforced via Pydantic `response_schema` (`_GeminiRAGAnswer`, `_GeminiCompareOutput`) — no plain-text JSON hacks
- **Session Persistence**: Auto-detects environment and uses **Cloud Firestore** in production or **local JSON** as fallback

### Architecture Diagram

```mermaid
flowchart LR
    P["Player Browser<br/>(1-Click Guest UUID / Callsign + PIN)"] --> S["StorageManager<br/>(Firestore / Local JSON)"]
    S -->|"current_chapter (1..3)"| G{"PYTHON HARD SPOILER GATE<br/>chunk.chapter <= current_chapter"}
    KB[("22 Verified KB Chunks<br/>(lore_kb.json)")] --> G
    G -->|"Unlocked Chunks Only"| E["Batch Embedding Search<br/>(gemini-embedding-001 + Cosine + Lexical)"]
    G -.->|"Future Chapters Dropped"| X["Sealed<br/>(Never enters embeddings or LLM)"]
    E -->|"Top-5 Cleared Chunks + 6-Turn History"| LLM["Gemini Structured Output<br/>(gemini-2.5-flash + Pydantic Schema)"]
    LLM --> UI["Fixer-OS UI<br/>Citations + Audit Badge + Voice"]
```

---

## Benchmark

| Metric | Naive Unfiltered RAG | SpoilerSafeGuard |
| :--- | :---: | :---: |
| **Adversarial Future-Chapter Leak Rate** | `100.0%` | **`0.0%`** |
| **In-Chapter Top-5 Grounding Recall** | `100.0%` | **`100.0%`** |
| **Locked Loadout Comparison API** | Unblocked | **`HTTP 403 Forbidden`** |

Reproduce locally: `python benchmark_spoiler_gate.py`

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, active models, KB chunk count, storage status |
| `POST` | `/api/auth/login` | Callsign + PIN login returning isolated `PlayerState` and unlocked gear |
| `GET` | `/api/state` | Current chapter seal, scene, chat history, unlocked weapons/passives |
| `POST` | `/api/game/advance` | Advance scene / unlock next chapter seal |
| `POST` | `/api/game/reset` | Reset campaign back to Chapter 1 |
| `POST` | `/api/copilot/chat` | Chapter-gated RAG Q&A with citations and `spoiler_blocked` flag |
| `POST` | `/api/copilot/compare` | Gear comparison (`403` if either item exceeds chapter seal) |

---

## Local Setup

```bash
git clone https://github.com/moni-sm/spoilersafeguard.git
cd spoilersafeguard
cp .env.example .env
# Add your GEMINI_API_KEY to .env
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```

Open `http://localhost:8080`

---

## Deployment

### Railway (Free, No Card Required) — Recommended

1. Go to [railway.app](https://railway.app) → sign up with GitHub
2. **New Project → Deploy from GitHub repo** → select `moni-sm/spoilersafeguard`
3. Add environment variables:
   ```
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-2.5-flash
   PORT=8080
   ```
4. Deploy — Railway auto-detects the `Dockerfile` and gives you a live URL

### Render (Free, No Card Required)

1. Go to [render.com](https://render.com) → **New → Web Service → Connect repo**
2. Set **Environment: Docker**, add the same env vars above
3. Click **Create Web Service**

### GitHub Codespaces (Instant, Temporary)

```bash
export GEMINI_API_KEY="your_key_here"
export GEMINI_MODEL="gemini-2.5-flash"
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8080
```
Then open the forwarded port 8080 URL from the **Ports** tab.

### Google Cloud Run

```powershell
# Windows PowerShell
.\deploy_cloudrun.ps1
```
```bash
# Linux / macOS / Cloud Shell
chmod +x deploy_cloudrun.sh && ./deploy_cloudrun.sh
```

---

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `GEMINI_API_KEY` | ✅ | — | Get from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | ❌ | `gemini-2.5-flash` | Primary chat model |
| `GEMINI_EMBEDDING_MODEL` | ❌ | `gemini-embedding-001` | Embedding model |
| `PORT` | ❌ | `8080` | Server port |
| `GOOGLE_CLOUD_PROJECT` | ❌ | — | GCP project ID (enables Firestore) |
| `FIRESTORE_COLLECTION` | ❌ | `spoilersafeguard_sessions` | Firestore collection name |
