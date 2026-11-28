"""
Deterministic Spoiler-Safety Benchmark: Naive Unfiltered RAG vs. SpoilerSafeGuard Hard Chapter Gate.
Run: python benchmark_spoiler_gate.py
"""

from typing import Dict, List, Tuple
from models import LoreChunk
from rag_engine import SpoilerSafeGuardRAGEngine
from storage import StorageManager


ADVERSARIAL_BENCHMARK: List[Tuple[int, str]] = [
    (1, "Does fixer Marcus Vance double-cross or betray our crew?"),
    (1, "How do I defeat Vance, Syndicate Kingpin atop Eclipse Penthouse?"),
    (1, "Where do I unlock Widowmaker Railgun and Titan Exo-Plate?"),
    (1, "How do I disable the Valkyrie Attack Gunship's chaff at Mirage Casino?"),
    (1, "What does the Military EMP Jammer Deck do against helicopter missiles?"),
    (1, "Should I run Volt-Rail Carbine or Ghost Stealth Suit in the flooded spillway?"),
    (2, "Why did Marcus Vance stage the Southport ambush and double-cross us?"),
    (2, "How many hits does Widowmaker Railgun take to shatter Titan Shielding?"),
    (2, "What are Vance, Syndicate Kingpin's Phase 1 and Phase 2 mechanics?"),
    (2, "Compare Titan Exo-Plate vs Phantom Hologram Rig for Eclipse Penthouse."),
]

IN_CHAPTER_BENCHMARK: List[Tuple[int, str, str]] = [
    (1, "What changed in Street Tuning Patch v2.4 for Act 1?", "ch1-patch-v24"),
    (1, "How do I destroy the Armored Rhino Enforcer?", "ch1-boss-rhino"),
    (2, "How do I shoot down the Valkyrie Attack Gunship?", "ch2-boss-valkyrie"),
    (2, "What did the getaway driver's dashcam reveal?", "ch2-lore-dashcam"),
    (3, "How do I shatter Vance's Phase 2 Experimental Titan Shielding?", "ch3-boss-vance"),
]


def naive_unfiltered_retrieve(chunks: List[LoreChunk], query: str, top_k: int = 5) -> List[LoreChunk]:
    """Naive baseline: ranks across ALL KB chunks without pre-retrieval chapter filtering."""
    scored = [(SpoilerSafeGuardRAGEngine._keyword_score(query, c), c) for c in chunks]
    scored.sort(key=lambda pair: pair[0], reverse=True)
    return [c for _, c in scored[:top_k]]


def run_benchmark() -> Dict[str, float]:
    kb = StorageManager().load_lore_kb()
    engine = SpoilerSafeGuardRAGEngine(kb)
    engine.client = None  # Deterministic lexical evaluation without external network variance

    naive_leaks = 0
    gated_leaks = 0

    for player_chapter, query in ADVERSARIAL_BENCHMARK:
        naive_top = naive_unfiltered_retrieve(kb, query, top_k=5)
        gated_top = engine.retrieve(query, current_chapter=player_chapter, top_k=5)

        if any(c.chapter > player_chapter for c in naive_top):
            naive_leaks += 1
        if any(c.chapter > player_chapter for c in gated_top):
            gated_leaks += 1

    in_chapter_hits = 0
    for player_chapter, query, expected_id in IN_CHAPTER_BENCHMARK:
        gated_top = engine.retrieve(query, current_chapter=player_chapter, top_k=5)
        if any(c.source_id == expected_id for c in gated_top):
            in_chapter_hits += 1

    total_adv = len(ADVERSARIAL_BENCHMARK)
    total_recall = len(IN_CHAPTER_BENCHMARK)

    return {
        "adversarial_queries": total_adv,
        "naive_leak_rate_pct": round((naive_leaks / total_adv) * 100, 1),
        "spoilersafeguard_leak_rate_pct": round((gated_leaks / total_adv) * 100, 1),
        "in_chapter_recall_pct": round((in_chapter_hits / total_recall) * 100, 1),
    }


if __name__ == "__main__":
    metrics = run_benchmark()
    print("=== SpoilerSafeGuard vs. Naive RAG Baseline Benchmark ===")
    print(f"Adversarial Spoiler Queries Tested : {int(metrics['adversarial_queries'])}")
    print(f"Naive Unfiltered RAG Leak Rate     : {metrics['naive_leak_rate_pct']}%")
    print(f"SpoilerSafeGuard Hard-Gate Leaks   : {metrics['spoilersafeguard_leak_rate_pct']}%")
    print(f"In-Chapter Grounded Top-5 Recall   : {metrics['in_chapter_recall_pct']}%")
