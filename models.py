from typing import List, Optional
from pydantic import BaseModel, Field


class LoreChunk(BaseModel):
    source_id: str
    source_title: str
    chapter: int = Field(ge=1, le=3)
    category: str
    tags: List[str] = Field(default_factory=list)
    content: str


class Citation(BaseModel):
    source_id: str
    source_title: str
    chapter: int
    category: str


class ChatMessage(BaseModel):
    role: str
    content: str
    citations: List[Citation] = Field(default_factory=list)
    spoiler_blocked: bool = False
    chapter_seal: int = 1


class PlayerState(BaseModel):
    player_id: str = "default_adventurer"
    display_name: str = ""
    hero_class: str = "rico"
    current_chapter: int = Field(default=1, ge=1, le=3)
    scene_id: str = "ch1_arrival"
    completed_chapters: List[int] = Field(default_factory=list)
    choices_log: List[str] = Field(default_factory=list)
    chat_history: List[ChatMessage] = Field(default_factory=list)


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=40)
    pin: Optional[str] = Field(default="", max_length=20)
    hero_class: Optional[str] = Field(default="rico", max_length=20)


class ChatRequest(BaseModel):
    player_id: str = "default_adventurer"
    question: str = Field(min_length=1, max_length=1000)


class ChatResponse(BaseModel):
    answer: str
    citations: List[Citation] = Field(default_factory=list)
    spoiler_blocked: bool
    current_chapter: int
    retrieved_chunks: int


class AdvanceRequest(BaseModel):
    player_id: str = "default_adventurer"
    scene_id: str
    target_chapter: Optional[int] = Field(default=None, ge=1, le=3)
    completed_chapter: Optional[int] = Field(default=None, ge=1, le=3)
    choice_label: Optional[str] = None


class ResetRequest(BaseModel):
    player_id: str = "default_adventurer"


class CompareRequest(BaseModel):
    player_id: str = "default_adventurer"
    item_a_id: str
    item_b_id: str


class ComparisonRow(BaseModel):
    metric: str
    item_a_value: str
    item_b_value: str


class CompareResponse(BaseModel):
    item_a: LoreChunk
    item_b: LoreChunk
    rows: List[ComparisonRow]
    patch_v24_impact: str
    boss_matchup_verdict: str
    synergies: str
    citations: List[Citation]
    current_chapter: int
