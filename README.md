# SpoilerSafeGuard — GTA: Vice Syndicate

**SpoilerSafeGuard** is a full-stack, chapter-gated AI gaming companion called **Fixer-OS**, embedded inside a playable 3-Act story-driven RPG/heist game — **GTA: Vice Syndicate**. It uses Google Gemini to answer tactical questions about the game while enforcing a hard architectural spoiler gate so players never see content beyond their current chapter.

- 🔗 **GitHub**: [github.com/moni-sm/spoilersafeguard](https://github.com/moni-sm/spoilersafeguard)
- ⚡ **Stack**: Python · FastAPI · Google Gemini API · Vanilla JS/HTML/CSS

---

## The Problem It Solves

Standard AI chatbots and RAG systems have a critical flaw for story-driven games: even if you say *"don't spoil me"*, the moment late-game documents enter the LLM's context via vector search, spoilers leak. Prompt-only guards fail.

**SpoilerSafeGuard fixes this at the architecture level** — future chapter content is filtered in Python *before* it ever reaches embeddings or the LLM. The gate is enforced server-side and cannot be bypassed by prompt injection.

```
Player asks a question
        ↓
Hard Python Gate: chunk.chapter <= current_chapter  ← enforced BEFORE embedding
        ↓
Only unlocked chunks reach the vector search
        ↓
Only unlocked chunks reach the Gemini prompt
        ↓
Answer with citations + spoiler_blocked flag
```

---

## How the Game Works

The game is set in **Vice City** and follows a 3-Act heist campaign:

| Act | Setting | Boss | Weakness |
|---|---|---|---|
| **Chapter 1** | Southport Neon Docks | Armored Rhino Enforcer | Thermal / Incendiary |
| **Chapter 2** | Mirage Casino Spillway | Valkyrie Attack Gunship | Shock + EMP Jammer |
| **Chapter 3** | Eclipse Penthouse Helipad | Vance, Syndicate Kingpin | Plasma / Railgun |

Players pick a **crew specialist** at the start:
- 🔴 **Rico Morales** — Assault specialist
- 🔵 **Maya Lin** — Tech & stealth specialist
- 🟡 **Dante Cole** — Infiltration specialist

As players complete each chapter, their chapter seal lifts and **Fixer-OS unlocks more intel** — more lore, more gear comparisons, more boss details.

---

## Fixer-OS — The AI Companion

**Fixer-OS** is the in-game AI assistant that players interact with via a smartphone UI on the right side of the screen. It is powered by Gemini and can:

- **Answer tactical questions** — boss weaknesses, loadout tips, patch notes, lore
- **Block spoiler queries** — if you ask about a future chapter boss or plot twist, it refuses without leaking anything
- **Compare gear** — structured side-by-side loadout comparison via the **Ammu-Bench** tool
- **Cite sources** — every answer includes inline citations like `[Source Title | Ch. 1]`
- **Speak answers aloud** — built-in voice narration using the Web Speech API

### Example Interaction

> **Player (at Chapter 1)**: "Who is the final boss?"
>
> **Fixer-OS**: *"Fixer-OS Chapter 1 Clearance blocks classified files beyond your current heist progress. Advance further to lift the seal."* `[spoiler_blocked: true]`

> **Player (at Chapter 1)**: "How do I beat the Rhino?"
>
> **Fixer-OS**: *"The Armored Rhino Enforcer is weak to Thermal/Incendiary fire. Use the Thermal Breacher SMG (buffed +15% in Patch v2.4) to melt its Reactive Plating. When its amber laser sights flash — Tactical Roll, then punish."* `[Tactical File: Armored Rhino Enforcer | Ch. 1]`

---

## Knowledge Base

The game's knowledge base (`data/lore_kb.json`) contains **22 verified lore chunks** spread across 3 chapters, covering 4 categories:

| Category | Description | Count |
|---|---|---|
| **Lore** | Story beats, NPC dossiers, wiretap files, evidence logs | 8 |
| **Boss Guide** | Tactical files with weaknesses, phases, and counters | 3 |
| **Equipment** | Weapon/armor/gadget specs with damage stats | 8 |
| **Patch Notes** | Street Patch v2.4 balance changes per chapter | 3 |

Each chunk has a `chapter` field (1–3). The spoiler gate ensures `chunk.chapter <= current_chapter` at all times.

<details>
<summary>Sample KB chunk (Ch. 1 Boss Guide)</summary>

```json
{
  "source_id": "ch1-boss-rhino",
  "source_title": "Tactical File: Armored Rhino Enforcer",
  "chapter": 1,
  "category": "Boss Guide",
  "tags": ["armored rhino enforcer", "boss", "thermal", "reactive plating"],
  "content": "The Armored Rhino Enforcer is weak to Thermal/Incendiary rounds. At 50% HP it deploys Reactive Plating (+40% ballistic resistance). Perform a Tactical Roll when amber laser sights flash, then punish with Thermal fire."
}
```
</details>

---

## System Architecture

```mermaid
flowchart LR
    P["Player Browser<br/>(Guest UUID / Callsign + PIN)"] --> SM["StorageManager<br/>(Firestore / Local JSON)"]
    SM -->|"current_chapter (1–3)"| GATE{"HARD PYTHON SPOILER GATE<br/>chunk.chapter ≤ current_chapter"}
    KB[("22 KB Chunks<br/>lore_kb.json")] --> GATE
    GATE -->|"Unlocked chunks only"| EMB["Batch Embedding Search<br/>(gemini-embedding-001<br/>Cosine + Lexical fallback)"]
    GATE -.->|"Future chapters dropped"| SEAL["Sealed — never<br/>reaches LLM"]
    EMB -->|"Top-5 chunks<br/>+ 6-turn history"| LLM["Gemini Structured Output<br/>(gemini-2.5-flash<br/>Pydantic response_schema)"]
    LLM --> UI["Fixer-OS UI<br/>Answer + Citations + Voice"]
```

### Key Design Decisions

| Decision | Why |
|---|---|
| **Gate runs before embedding** | Prevents future-chapter content from ever influencing vector similarity scores |
| **Gate runs before LLM prompt** | Prevents future-chapter content from leaking via context window |
| **Pydantic `response_schema`** | Forces structured JSON output — no prompt hacking, no parsing errors |
| **`spoiler_blocked` flag** | Explicit boolean returned to the UI so it can display a clear block indicator |
| **`HTTP 403` on locked gear comparisons** | Server enforces chapter seal on the compare API — cannot be bypassed client-side |
| **Local JSON fallback** | App runs fully without any Google Cloud account |

---

## Project Structure

```
spoilersafeguard/
├── main.py              # FastAPI app — all API routes
├── rag_engine.py        # Gemini RAG engine — spoiler gate, retrieval, structured output
├── storage.py           # StorageManager — Firestore + local JSON fallback
├── models.py            # Pydantic models — PlayerState, ChatResponse, LoreChunk, etc.
├── data/
│   └── lore_kb.json     # 22 verified KB chunks (3 chapters × 4 categories)
├── static/
│   └── index.html       # Full game UI (single file, vanilla JS)
├── tests/
│   └── test_spoiler_gate.py  # Pytest suite — spoiler gate, API, benchmark
├── Dockerfile           # Production container (python:3.12-slim, non-root)
├── requirements.txt
└── .env.example
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health, active models, KB chunk count, storage backend |
| `POST` | `/api/auth/login` | Login with Callsign + PIN — returns isolated `PlayerState` |
| `GET` | `/api/state` | Current chapter, scene, chat history, unlocked gear |
| `POST` | `/api/game/advance` | Advance scene or unlock next chapter |
| `POST` | `/api/game/reset` | Reset campaign to Chapter 1 |
| `POST` | `/api/copilot/chat` | Chapter-gated RAG Q&A with citations and `spoiler_blocked` flag |
| `POST` | `/api/copilot/compare` | Gear comparison — `HTTP 403` if either item is beyond chapter seal |

### Request/Response Examples

<details>
<summary>POST /api/copilot/chat</summary>

```json
// Request
{
  "player_id": "usr_rico_abc123",
  "question": "What is the Rhino's weakness?"
}

// Response
{
  "answer": "The Armored Rhino Enforcer is weak to Thermal fire. Use the Thermal Breacher SMG buffed in Patch v2.4 (+15% burn damage). Tactical Roll when amber laser sights flash. [Tactical File: Armored Rhino Enforcer | Ch. 1]",
  "citations": [{"source_id": "ch1-boss-rhino", "source_title": "Tactical File: Armored Rhino Enforcer", "chapter": 1, "category": "Boss Guide"}],
  "spoiler_blocked": false,
  "current_chapter": 1,
  "retrieved_chunks": 5
}
```
</details>

<details>
<summary>POST /api/copilot/compare (locked item → 403)</summary>

```json
// Request — item_b is Chapter 3 (player is at Chapter 1)
{ "player_id": "usr_rico_abc123", "item_a_id": "ch1-gear-breacher", "item_b_id": "ch3-gear-railgun" }

// Response
HTTP 403 Forbidden
{ "detail": "One or both selected items are sealed beyond Chapter 1." }
```
</details>

---

## Player Session & Identity

- **Guest play**: Leave Callsign blank → auto-generates a UUID session, no friction
- **Named session**: Enter Callsign + optional PIN → deterministic `player_id` via SHA-256 of `name:pin` → same session restored across devices
- **Isolation**: Each player has their own `PlayerState` in Firestore (or local JSON) — chapter progress, scene, choices log, and chat history are fully isolated
- **History**: Last 30 messages stored; last 6 turns (12 messages) sent to Gemini as context, filtered by chapter seal

---

## Benchmark

| Metric | Naive Unfiltered RAG | SpoilerSafeGuard |
|:---|:---:|:---:|
| **Adversarial Future-Chapter Leak Rate (10 queries)** | `100.0%` | **`0.0%`** |
| **In-Chapter Top-5 Grounding Recall (5 queries)** | `100.0%` | **`100.0%`** |
| **Locked Loadout Compare API** | Unblocked | **`HTTP 403`** |

```bash
python benchmark_spoiler_gate.py
pytest tests/test_spoiler_gate.py -v
```

---

## Local Setup

```bash
git clone https://github.com/moni-sm/spoilersafeguard.git
cd spoilersafeguard
cp .env.example .env
# Edit .env — add your GEMINI_API_KEY
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8080 --reload
```

Open `http://localhost:8080`

Get a free API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

---

## Deployment

### Railway — Free, No Card Required ⭐

1. [railway.app](https://railway.app) → sign up with GitHub
2. **New Project → Deploy from GitHub repo** → `moni-sm/spoilersafeguard`
3. Add env vars in the **Variables** tab:
   ```
   GEMINI_API_KEY=your_key
   GEMINI_MODEL=gemini-2.5-flash
   PORT=8080
   ```
4. Railway auto-detects the `Dockerfile` → live `*.railway.app` URL in ~3 min

### Render — Free, No Card Required

1. [render.com](https://render.com) → **New → Web Service → Connect repo**
2. **Environment: Docker** → add same env vars → **Create Web Service**

> ⚠️ Render free tier sleeps after 15 min of inactivity (slow cold start). Railway stays warm.

### GitHub Codespaces — Instant Temporary URL

```bash
export GEMINI_API_KEY="your_key"
export GEMINI_MODEL="gemini-2.5-flash"
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8080
```
Open the forwarded port 8080 from the **Ports** tab.

### Google Cloud Run

```powershell
# Windows
.\deploy_cloudrun.ps1
```
```bash
# Linux / macOS
chmod +x deploy_cloudrun.sh && ./deploy_cloudrun.sh
```

---

## Environment Variables

| Variable | Required | Default | Description |
|:---|:---:|:---|:---|
| `GEMINI_API_KEY` | ✅ | — | From [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | ❌ | `gemini-2.5-flash` | Primary chat model |
| `GEMINI_EMBEDDING_MODEL` | ❌ | `gemini-embedding-001` | Embedding model |
| `PORT` | ❌ | `8080` | Server port |
| `GOOGLE_CLOUD_PROJECT` | ❌ | — | GCP project ID — enables Firestore persistence |
| `GCS_BUCKET_NAME` | ❌ | — | GCS bucket — enables remote KB loading |
| `FIRESTORE_COLLECTION` | ❌ | `spoilersafeguard_sessions` | Firestore collection name |

> Without any Google Cloud vars, the app runs fully on **local JSON** — no GCP account needed.

---

## License

[MIT](LICENSE)
