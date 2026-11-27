import logging
import os
from pathlib import Path
from typing import Any, Dict

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from models import (
    AdvanceRequest,
    ChatMessage,
    ChatRequest,
    ChatResponse,
    CompareRequest,
    CompareResponse,
    PlayerState,
    ResetRequest,
)
from rag_engine import SpoilerSafeRAGEngine
from storage import StorageManager

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("spoilersafe.api")

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"

app = FastAPI(
    title="SpoilerSafe Co-Pilot — Chronicles of Aethelgard",
    version="1.0.0",
)

storage = StorageManager()
lore_chunks = storage.load_lore_kb()
rag_engine = SpoilerSafeRAGEngine(lore_chunks)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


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


@app.get("/api/state")
def get_state(player_id: str = "default_adventurer") -> Dict[str, Any]:
    state = storage.get_player_state(player_id)
    unlocked_equipment = [
        c.model_dump()
        for c in lore_chunks
        if c.category == "Equipment" and c.chapter <= state.current_chapter
    ]
    return {
        "state": state.model_dump(),
        "unlocked_equipment": unlocked_equipment,
    }


@app.post("/api/game/advance")
def advance_game(req: AdvanceRequest) -> Dict[str, Any]:
    state = storage.get_player_state(req.player_id)
    state.scene_id = req.scene_id

    if req.completed_chapter and req.completed_chapter not in state.completed_chapters:
        state.completed_chapters.append(req.completed_chapter)

    if req.target_chapter and req.target_chapter > state.current_chapter:
        state.current_chapter = min(3, req.target_chapter)

    if req.choice_label:
        state.choices_log.append(f"Ch.{state.current_chapter}: {req.choice_label}")

    storage.save_player_state(state)
    unlocked_equipment = [
        c.model_dump()
        for c in lore_chunks
        if c.category == "Equipment" and c.chapter <= state.current_chapter
    ]
    return {
        "state": state.model_dump(),
        "unlocked_equipment": unlocked_equipment,
    }


@app.post("/api/game/reset")
def reset_game(req: ResetRequest) -> Dict[str, Any]:
    fresh = PlayerState(player_id=req.player_id)
    storage.save_player_state(fresh)
    unlocked_equipment = [
        c.model_dump()
        for c in lore_chunks
        if c.category == "Equipment" and c.chapter <= fresh.current_chapter
    ]
    return {
        "state": fresh.model_dump(),
        "unlocked_equipment": unlocked_equipment,
    }


@app.post("/api/copilot/chat", response_model=ChatResponse)
def copilot_chat(req: ChatRequest) -> ChatResponse:
    state = storage.get_player_state(req.player_id)
    result = rag_engine.answer_question(req.question, current_chapter=state.current_chapter)

    state.chat_history.append(
        ChatMessage(
            role="user",
            content=req.question,
            chapter_seal=state.current_chapter,
        )
    )
    state.chat_history.append(
        ChatMessage(
            role="assistant",
            content=result.answer,
            citations=result.citations,
            spoiler_blocked=result.spoiler_blocked,
            chapter_seal=state.current_chapter,
        )
    )
    # Keep last 30 messages
    state.chat_history = state.chat_history[-30:]
    storage.save_player_state(state)
    return result


@app.post("/api/copilot/compare", response_model=CompareResponse)
def copilot_compare(req: CompareRequest) -> CompareResponse:
    state = storage.get_player_state(req.player_id)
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
