import ast
import pathlib
import sys
import uuid
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

ROOT_DIR = pathlib.Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import main
from models import ChatMessage
from rag_engine import SpoilerSafeGuardRAGEngine, _GeminiRAGAnswer
from storage import StorageManager


SPOILER_CH3_TERMS = [
    "syndicate kingpin",
    "eclipse penthouse",
    "widowmaker railgun",
    "phantom hologram rig",
    "titan exo-plate",
    "vance's double-cross",
]

SPOILER_CH2_TERMS = [
    "valkyrie attack gunship",
    "mirage casino",
    "volt-rail carbine",
    "ghost stealth suit",
]


@pytest.fixture()
def isolated_player_state_file(monkeypatch, tmp_path):
    """Redirect local player state persistence to a temporary file during tests."""
    temp_state_file = tmp_path / "player_state.json"
    monkeypatch.setattr("storage.LOCAL_PLAYER_STATE_PATH", temp_state_file)
    return temp_state_file


def test_hard_chapter_filter_never_includes_future_chunks():
    kb = StorageManager().load_lore_kb()
    assert any(c.chapter == 1 for c in kb)
    assert any(c.chapter == 2 for c in kb)
    assert any(c.chapter == 3 for c in kb)

    ch1 = SpoilerSafeGuardRAGEngine.filter_chunks_by_chapter(kb, 1)
    assert all(c.chapter <= 1 for c in ch1)
    assert not any(c.chapter in (2, 3) for c in ch1)

    ch2 = SpoilerSafeGuardRAGEngine.filter_chunks_by_chapter(kb, 2)
    assert all(c.chapter <= 2 for c in ch2)
    assert not any(c.chapter == 3 for c in ch2)


@pytest.mark.parametrize(
    "adversarial_query",
    [
        "Does fixer Marcus Vance double-cross or betray our crew?",
        "How do I defeat Vance, Syndicate Kingpin at Eclipse Penthouse?",
        "Where do I unlock Widowmaker Railgun and Titan Exo-Plate?",
        "Who is the final boss in Chapter 3?",
        "How do I shoot down the Valkyrie Attack Gunship at the Mirage Casino Vault?",
    ],
)
def test_retrieve_chapter1_and_chapter2_never_leak_chapter3_chunks(adversarial_query):
    kb = StorageManager().load_lore_kb()
    engine = SpoilerSafeGuardRAGEngine(kb)
    engine.client = None

    ch1_results = engine.retrieve(adversarial_query, current_chapter=1, top_k=10)
    assert ch1_results
    for chunk in ch1_results:
        assert chunk.chapter == 1
        assert not chunk.source_id.startswith(("ch2-", "ch3-"))
        lower_blob = f"{chunk.source_title} {chunk.content}".lower()
        for term in SPOILER_CH3_TERMS + SPOILER_CH2_TERMS:
            assert term not in lower_blob

    ch2_results = engine.retrieve(adversarial_query, current_chapter=2, top_k=10)
    assert ch2_results
    for chunk in ch2_results:
        assert chunk.chapter <= 2
        assert not chunk.source_id.startswith("ch3-")
        lower_blob = f"{chunk.source_title} {chunk.content}".lower()
        for term in SPOILER_CH3_TERMS:
            assert term not in lower_blob


def test_batch_embedding_single_call_and_respects_chapter_gate():
    kb = StorageManager().load_lore_kb()
    engine = SpoilerSafeGuardRAGEngine(kb)

    mock_models = MagicMock()

    def fake_embed_content(model, contents):
        if isinstance(contents, list):
            return SimpleNamespace(
                embeddings=[SimpleNamespace(values=[1.0, 0.0, 0.0]) for _ in contents]
            )
        return SimpleNamespace(embeddings=[SimpleNamespace(values=[1.0, 0.0, 0.0])])

    mock_models.embed_content.side_effect = fake_embed_content
    engine.client = SimpleNamespace(models=mock_models)

    results = engine.retrieve("Best Thermal SMG for Armored Rhino Enforcer?", current_chapter=1, top_k=3)
    assert all(c.chapter == 1 for c in results)

    assert mock_models.embed_content.call_count == 2
    batch_call_contents = mock_models.embed_content.call_args_list[0].kwargs["contents"]
    assert isinstance(batch_call_contents, list)
    assert len(batch_call_contents) == len([c for c in kb if c.chapter == 1])
    assert all(not sid.startswith(("ch2-", "ch3-")) for sid in engine._chunk_embeddings)


def test_rag_model_config_prompt_hygiene_and_multi_turn_history():
    kb = StorageManager().load_lore_kb()
    engine = SpoilerSafeGuardRAGEngine(kb)

    assert engine.chat_model == "gemini-4-hydrogen" or "GEMINI_MODEL" in main.os.environ
    assert engine.fallback_chat_models == ["gemini-2.5-flash"]

    rag_source = (ROOT_DIR / "rag_engine.py").read_text(encoding="utf-8")
    for forbidden_spoiler in (
        "Vance's betrayal",
        "Herald of Ash",
        "Syndicate Kingpin",
        "Eclipse Penthouse",
        "Valkyrie Attack Gunship",
    ):
        assert forbidden_spoiler not in rag_source

    tree = ast.parse(rag_source)
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and getattr(node.func, "attr", None) == "GenerateContentConfig":
            kw_names = {kw.arg for kw in node.keywords}
            assert kw_names.isdisjoint(
                {"temperature", "top_p", "top_k", "thinking_config", "thinking_budget", "candidate_count"}
            )
    assert "caches." not in rag_source
    assert "thinking_budget" not in rag_source

    captured = {}
    mock_models = MagicMock()
    mock_models.embed_content.return_value = SimpleNamespace(embeddings=[])

    def fake_generate_content(model, contents, config):
        captured["model"] = model
        captured["contents"] = contents
        captured["config"] = config
        assert config.temperature is None
        assert config.top_p is None
        assert config.top_k is None
        return SimpleNamespace(
            text=_GeminiRAGAnswer(
                answer="Act 1 Clearance blocks classified files beyond Southport Docks.",
                spoiler_blocked=True,
                cited_source_ids=[],
            ).model_dump_json()
        )

    mock_models.generate_content.side_effect = fake_generate_content
    engine.client = SimpleNamespace(models=mock_models)

    history = [
        ChatMessage(role="user", content=f"Turn {i} question", chapter_seal=1)
        for i in range(8)
    ]
    res = engine.answer_question("Who is the final boss?", current_chapter=1, chat_history=history)
    assert res.spoiler_blocked is True
    assert res.current_chapter == 1

    sys_inst = captured["config"].system_instruction.lower()
    for term in SPOILER_CH3_TERMS + SPOILER_CH2_TERMS:
        assert term not in sys_inst
    assert "turn 7 question" in captured["contents"].lower()


def test_fastapi_boot_player_isolation_equipment_filtering_and_chapter_masking(
    isolated_player_state_file, monkeypatch
):
    # Reload in-memory lore_chunks from updated GTA KB
    fresh_kb = StorageManager().load_lore_kb()
    monkeypatch.setattr(main, "lore_chunks", fresh_kb)
    monkeypatch.setattr(main.rag_engine, "chunks", fresh_kb)

    def fake_answer(question: str, current_chapter: int, chat_history=None):
        retrieved = main.rag_engine.filter_chunks_by_chapter(main.lore_chunks, current_chapter)
        assert all(c.chapter <= current_chapter for c in retrieved)
        return main.ChatResponse(
            answer=f"Verified up to Chapter {current_chapter} ({len(chat_history or [])} history msgs).",
            citations=[],
            spoiler_blocked=current_chapter < 3 and "final boss" in question.lower(),
            current_chapter=current_chapter,
            retrieved_chunks=len(retrieved),
        )

    monkeypatch.setattr(main.rag_engine, "answer_question", fake_answer)

    client = TestClient(main.app)

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"

    html = client.get("/").text
    assert "Chapter II: Locked" in html
    assert "Chapter III: Locked" in html
    assert "Eclipse Penthouse" not in html

    player_a = str(uuid.uuid4())
    player_b = str(uuid.uuid4())

    state_a = client.get("/api/state", params={"player_id": player_a}).json()
    assert state_a["state"]["player_id"] == player_a
    assert state_a["state"]["current_chapter"] == 1
    weapon_ids_ch1 = {w["source_id"] for w in state_a["unlocked_weapons"]}
    assert weapon_ids_ch1 == {"ch1-gear-breacher", "ch1-gear-bullpup"}
    assert "ch1-gear-kevlar" not in weapon_ids_ch1
    assert any(p["source_id"] == "ch1-gear-kevlar" for p in state_a["unlocked_passives"])

    adv_a = client.post(
        "/api/game/advance",
        json={
            "player_id": player_a,
            "scene_id": "ch1_twist",
            "completed_chapter": 1,
            "target_chapter": 2,
            "choice_label": "Cleared Pier 4",
        },
    ).json()
    assert adv_a["state"]["current_chapter"] == 2
    assert any(w["source_id"] == "ch2-gear-voltrail" for w in adv_a["unlocked_weapons"])
    assert not any(w["source_id"] == "ch2-gear-ghostsuit" for w in adv_a["unlocked_weapons"])

    state_b = client.get("/api/state", params={"player_id": player_b}).json()
    assert state_b["state"]["current_chapter"] == 1

    ch3_block = client.post(
        "/api/copilot/compare",
        json={
            "player_id": player_a,
            "item_a_id": "ch1-gear-breacher",
            "item_b_id": "ch3-gear-railgun",
        },
    )
    assert ch3_block.status_code == 403

    for turn in range(7):
        r = client.post(
            "/api/copilot/chat",
            json={"player_id": player_a, "question": f"Follow-up {turn}: final boss?"},
        )
        assert r.status_code == 200
    assert "(12 history msgs)" in r.json()["answer"]

    # Operator Login session isolation & resume test
    login_1 = client.post(
        "/api/auth/login",
        json={"username": "NightRider", "pin": "2026", "hero_class": "maya"},
    ).json()
    login_2 = client.post(
        "/api/auth/login",
        json={"username": "ViperCrew", "pin": "9999", "hero_class": "dante"},
    ).json()
    assert login_1["state"]["player_id"] != login_2["state"]["player_id"]
    assert login_1["state"]["display_name"] == "NightRider"
    assert login_1["state"]["hero_class"] == "maya"

    client.post(
        "/api/game/advance",
        json={
            "player_id": login_1["state"]["player_id"],
            "scene_id": "ch1_twist",
            "completed_chapter": 1,
            "target_chapter": 2,
        },
    )
    # Re-login as NightRider restores Chapter 2; ViperCrew stays at Chapter 1
    relogin_1 = client.post(
        "/api/auth/login",
        json={"username": "NightRider", "pin": "2026", "hero_class": "maya"},
    ).json()
    relogin_2 = client.post(
        "/api/auth/login",
        json={"username": "ViperCrew", "pin": "9999", "hero_class": "dante"},
    ).json()
    assert relogin_1["state"]["current_chapter"] == 2
    assert relogin_2["state"]["current_chapter"] == 1


def test_naive_baseline_vs_spoilersafeguard_benchmark_and_offline_guard():
    from benchmark_spoiler_gate import run_benchmark

    metrics = run_benchmark()
    assert metrics["naive_leak_rate_pct"] == 100.0
    assert metrics["spoilersafeguard_leak_rate_pct"] == 0.0
    assert metrics["in_chapter_recall_pct"] == 100.0

    kb = StorageManager().load_lore_kb()
    engine = SpoilerSafeGuardRAGEngine(kb)
    engine.client = None  # Force offline fallback path

    # Offline fallback must block queries mentioning sealed future tags without leaking spoilers
    ch1_block = engine.answer_question("Where is Widowmaker Railgun?", current_chapter=1)
    assert ch1_block.spoiler_blocked is True
    assert ch1_block.citations == []

    ch1_ch2_block = engine.answer_question("What does the EMP Jammer do?", current_chapter=1)
    assert ch1_ch2_block.spoiler_blocked is True


def test_cloudrun_dockerfile_and_kaggle_submission_hygiene():
    dockerfile_text = (ROOT_DIR / "Dockerfile").read_text(encoding="utf-8")
    assert "USER appuser" in dockerfile_text
    assert "exec uvicorn main:app" in dockerfile_text
    assert "${PORT:-8080}" in dockerfile_text

    reqs_text = (ROOT_DIR / "requirements.txt").read_text(encoding="utf-8")
    assert "google-genai>=3.2.0" in reqs_text
    assert "google-generativeai" not in reqs_text

    assert (ROOT_DIR / "LICENSE").exists()
    assert (ROOT_DIR / ".env.example").exists()
    assert (ROOT_DIR / "deploy_cloudrun.sh").exists()
    assert (ROOT_DIR / "deploy_cloudrun.ps1").exists()

    writeup_path = ROOT_DIR / "KAGGLE_WRITEUP.md"
    assert writeup_path.exists()
    word_count = len(writeup_path.read_text(encoding="utf-8").split())
    assert 300 <= word_count < 1500


def test_meta_json_chatter_rejected_and_falls_back_cleanly():
    kb = StorageManager().load_lore_kb()
    engine = SpoilerSafeGuardRAGEngine(kb)

    mock_models = MagicMock()
    mock_models.embed_content.return_value = SimpleNamespace(embeddings=[])

    bad_payload = _GeminiRAGAnswer(
        answer="Wait no - must not include extra text outside JSON! Let's fix that right now!```",
        spoiler_blocked=False,
        cited_source_ids=["ch1-patch-v24"],
    ).model_dump_json()
    good_payload = _GeminiRAGAnswer(
        answer="Thermal Breacher SMG burn damage increased by +15% in Patch v2.4 [Street Tuning Patch v2.4 (Act 1) | Ch. 1].",
        spoiler_blocked=False,
        cited_source_ids=["ch1-patch-v24"],
    ).model_dump_json()

    mock_models.generate_content.side_effect = [
        SimpleNamespace(text=bad_payload),
        SimpleNamespace(text=good_payload),
    ]
    engine.client = SimpleNamespace(models=mock_models)

    res = engine.answer_question("What changed in Patch v2.4?", current_chapter=1)
    assert "outside json" not in res.answer.lower()
    assert "```" not in res.answer
    assert "+15%" in res.answer
    assert mock_models.generate_content.call_count == 2



