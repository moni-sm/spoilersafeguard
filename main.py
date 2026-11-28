import hashlib
import logging
import os
import re
import threading
import uuid
from pathlib import Path
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from models import (
    AdvanceRequest,
    ChatMessage,
    ChatRequest,
    ChatResponse,
    CompareRequest,
    CompareResponse,
    LoginRequest,
    LoreChunk,
    PlayerState,
    ResetRequest,
)
from rag_engine import SpoilerSafeGuardRAGEngine
from storage import StorageManager

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("spoilersafeguard.api")

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(
    title="SpoilerSafeGuard — GTA: Vice Syndicate",
    version="2.0.0",
)

storage = StorageManager()
lore_chunks = storage.load_lore_kb()
rag_engine = SpoilerSafeGuardRAGEngine(lore_chunks)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

PLAYER_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,128}$")
LEGACY_DEFAULT_PLAYER_ID = "default_adventurer"
WEAPON_TAGS = {
    "weapon",
    "smg",
    "rifle",
    "carbine",
    "railgun",
    "shotgun",
    "pistol",
    "sword",
    "greatsword",
    "bow",
    "spear",
    "polearm",
}
state_lock = threading.RLock()


def _resolve_player_id(*candidates: Optional[str]) -> str:
    """Resolve and validate a per-visitor player_id, generating a fresh UUID if omitted or legacy default."""
    for raw in candidates:
        if raw is None:
            continue
        cleaned = raw.strip()
        if not cleaned or cleaned == LEGACY_DEFAULT_PLAYER_ID:
            continue
        if not PLAYER_ID_PATTERN.match(cleaned):
            raise HTTPException(
                status_code=400,
                detail="Invalid player_id format. Use 1-128 alphanumeric, hyphen, or underscore characters.",
            )
        return cleaned
    return str(uuid.uuid4())


def _is_weapon_chunk(chunk: LoreChunk) -> bool:
    tags_lower = {t.lower() for t in chunk.tags}
    return bool(WEAPON_TAGS & tags_lower)


def _equipment_payload(current_chapter: int) -> Dict[str, Any]:
    unlocked_all_chunks = [c for c in lore_chunks if c.chapter <= current_chapter]
    unlocked = [c for c in unlocked_all_chunks if c.category == "Equipment"]
    total_count = len(lore_chunks)
    unlocked_count = len(unlocked_all_chunks)
    return {
        "unlocked_equipment": [c.model_dump() for c in unlocked],
        "unlocked_weapons": [c.model_dump() for c in unlocked if _is_weapon_chunk(c)],
        "unlocked_passives": [c.model_dump() for c in unlocked if not _is_weapon_chunk(c)],
        "kb_stats": {
            "unlocked_chunks": unlocked_count,
            "sealed_chunks": max(0, total_count - unlocked_count),
            "total_chunks": total_count,
        },
    }


@app.get("/")
def serve_index() -> FileResponse:
    return FileResponse(str(STATIC_DIR / "index.html"))


@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "gemini_configured": bool(rag_engine.client),
        "chat_model": rag_engine.chat_model,
        "embedding_model": rag_engine.embed_model,
        "total_kb_chunks": len(lore_chunks),
        "storage": storage.get_status(),
    }


def _prune_corrupted_history(state: PlayerState) -> bool:
    """Remove any corrupted meta-JSON assistant messages (and preceding orphaned user turn) from saved history."""
    if not state.chat_history:
        return False
    cleaned: List[ChatMessage] = []
    mutated = False
    for msg in state.chat_history:
        if msg.role == "assistant" and SpoilerSafeGuardRAGEngine.is_corrupted_meta_text(msg.content):
            mutated = True
            if cleaned and cleaned[-1].role == "user":
                cleaned.pop()
            continue
        cleaned.append(msg)
    if mutated:
        state.chat_history = cleaned
    return mutated


@app.get("/api/state")
def get_state(
    player_id: Optional[str] = Query(default=None),
    x_player_id: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    pid = _resolve_player_id(player_id, x_player_id)
    with state_lock:
        state = storage.get_player_state(pid)
        if _prune_corrupted_history(state):
            storage.save_player_state(state)
    return {
        "state": state.model_dump(),
        **_equipment_payload(state.current_chapter),
    }


@app.post("/api/auth/login")
def login_operator(req: LoginRequest) -> Dict[str, Any]:
    clean_name = req.username.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Callsign / username cannot be empty.")
    slug = re.sub(r"[^a-z0-9]+", "_", clean_name.lower()).strip("_")[:24] or "operator"
    pin_part = (req.pin or "").strip()
    digest = hashlib.sha256(f"{clean_name.lower()}:{pin_part}".encode("utf-8")).hexdigest()[:12]
    pid = f"usr_{slug}_{digest}"

    with state_lock:
        state = storage.get_player_state(pid)
        _prune_corrupted_history(state)
        state.display_name = clean_name
        if req.hero_class:
            state.hero_class = req.hero_class.strip().lower()[:20]
        storage.save_player_state(state)

    return {
        "state": state.model_dump(),
        **_equipment_payload(state.current_chapter),
    }


@app.post("/api/game/advance")
def advance_game(
    req: AdvanceRequest,
    player_id: Optional[str] = Query(default=None),
    x_player_id: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    pid = _resolve_player_id(req.player_id, player_id, x_player_id)
    with state_lock:
        state = storage.get_player_state(pid)
        state.scene_id = req.scene_id

        if req.completed_chapter and req.completed_chapter not in state.completed_chapters:
            state.completed_chapters.append(req.completed_chapter)

        if req.target_chapter and req.target_chapter > state.current_chapter:
            state.current_chapter = min(3, req.target_chapter)

        if req.choice_label:
            state.choices_log.append(f"Ch.{state.current_chapter}: {req.choice_label}")

        storage.save_player_state(state)
    return {
        "state": state.model_dump(),
        **_equipment_payload(state.current_chapter),
    }


@app.post("/api/game/reset")
def reset_game(
    req: ResetRequest,
    player_id: Optional[str] = Query(default=None),
    x_player_id: Optional[str] = Header(default=None),
) -> Dict[str, Any]:
    pid = _resolve_player_id(req.player_id, player_id, x_player_id)
    with state_lock:
        prev = storage.get_player_state(pid)
        fresh = PlayerState(
            player_id=pid,
            display_name=prev.display_name,
            hero_class=prev.hero_class,
        )
        storage.save_player_state(fresh)
    return {
        "state": fresh.model_dump(),
        **_equipment_payload(fresh.current_chapter),
    }


@app.post("/api/copilot/chat", response_model=ChatResponse)
def copilot_chat(
    req: ChatRequest,
    player_id: Optional[str] = Query(default=None),
    x_player_id: Optional[str] = Header(default=None),
) -> ChatResponse:
    pid = _resolve_player_id(req.player_id, player_id, x_player_id)
    with state_lock:
        state = storage.get_player_state(pid)
        chapter_seal = state.current_chapter
        # Last 6 turns (up to 12 user/assistant messages)
        recent_history = list(state.chat_history[-12:])

    result = rag_engine.answer_question(
        req.question,
        current_chapter=chapter_seal,
        chat_history=recent_history,
    )

    with state_lock:
        latest_state = storage.get_player_state(pid)
        latest_state.chat_history.append(
            ChatMessage(
                role="user",
                content=req.question,
                chapter_seal=chapter_seal,
            )
        )
        latest_state.chat_history.append(
            ChatMessage(
                role="assistant",
                content=result.answer,
                citations=result.citations,
                spoiler_blocked=result.spoiler_blocked,
                chapter_seal=chapter_seal,
            )
        )
        # Keep last 30 messages
        latest_state.chat_history = latest_state.chat_history[-30:]
        storage.save_player_state(latest_state)
    return result


@app.post("/api/copilot/compare", response_model=CompareResponse)
def copilot_compare(
    req: CompareRequest,
    player_id: Optional[str] = Query(default=None),
    x_player_id: Optional[str] = Header(default=None),
) -> CompareResponse:
    pid = _resolve_player_id(req.player_id, player_id, x_player_id)
    with state_lock:
        state = storage.get_player_state(pid)
    if req.item_a_id == req.item_b_id:
        raise HTTPException(status_code=400, detail="Please select two different items to compare.")
    try:
        return rag_engine.compare_loadouts(
            item_a_id=req.item_a_id,
            item_b_id=req.item_b_id,
            current_chapter=state.current_chapter,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="127.0.0.1", port=port, reload=True)
