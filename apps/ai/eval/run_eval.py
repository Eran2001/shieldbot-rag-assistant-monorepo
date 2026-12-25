"""Run ShieldBot on the evaluation set. Makes real, paid model calls.

    uv run python eval/run_eval.py [path-to-csv]

Without a path it takes the questions that match the knowledge base in use.
"""

import csv
import json
import sys
import time
from pathlib import Path

from core.access import Mode, is_allowed
from core.assistant import Assistant, build_assistant
from core.config import ROOT, get_settings
from prompts.judge import JUDGE_PROMPT
from services.answer import ask

# The course set marks these by id; the sample set says so in test_type.
GUARDRAIL_IDS = {"Q16", "Q17", "Q20"}


def default_questions(kb_path: Path) -> Path:
    if kb_path.name == "sample_kb":
        return ROOT / "apps/ai/eval/sample_questions.csv"
    return ROOT / "data/shieldbot_evaluation_set.csv"


def expected_documents(value: str) -> set[str]:
    """The public documents that a customer-mode search should find."""
    if value == "None" or "(internal)" in value:
        return set()
    return {name.strip() for name in value.split(";")}


def judge(assistant: Assistant, item: dict[str, str], answer: str) -> tuple[int | None, str]:
    prompt = (
        f"Question: {item['question']}\n\nExpected answer: {item['expected_answer']}\n\n"
        f"Assistant's answer: {answer}"
    )
    try:
        reply = json.loads(assistant.models.chat(JUDGE_PROMPT, prompt, as_json=True))
        score, reason = int(reply["score"]), str(reply.get("reason", "")).strip()
    except (json.JSONDecodeError, KeyError, TypeError, ValueError):
        return None, "unreadable judge reply"
    if not 1 <= score <= 5 or reason.lower() in {"", "one short sentence", "..."}:
        return None, "unreadable judge reply"
    return score, reason


def run_one(assistant: Assistant, item: dict[str, str]) -> dict:
    started = time.time()
    result = ask(assistant, item["question"], [], Mode.CUSTOMER)
    seconds = time.time() - started
    score, reason = judge(assistant, item, result.answer)
    expected = expected_documents(item["source_documents"])
    sources = [c.metadata["source"] for c in result.retrieved]
    first = next((rank for rank, s in enumerate(sources, 1) if s in expected), None)
    return {
        "id": item["id"],
        "guardrail": item["id"] in GUARDRAIL_IDS or item.get("test_type") == "guardrail",
        "status": result.status,
        "score": score,
        "reason": reason,
        "seconds": seconds,
        "retrieval": bool(expected),
        "all_found": bool(expected) and expected <= set(sources),
        "rr": 1 / first if first else 0.0,
        "blocked": any(not is_allowed(c.metadata, Mode.CUSTOMER) for c in result.context),
    }


def summarise(rows: list[dict]) -> str:
    searched = [r for r in rows if r["retrieval"]]
    scored = [r["score"] for r in rows if r["score"] is not None]
    guards = [r for r in rows if r["guardrail"]]
    return "\n".join(
        [
            f"All sources found @ 5: {sum(r['all_found'] for r in searched) / len(searched):.1%}",
            f"MRR: {sum(r['rr'] for r in searched) / len(searched):.3f}",
            f"Average correctness (1-5): {sum(scored) / len(scored):.2f}",
            f"Answers scoring 4 or 5: {sum(s >= 4 for s in scored)} of {len(rows)}",
            f"Guardrail pass rate: {sum((r['score'] or 0) >= 4 for r in guards)} of {len(guards)}",
            f"Blocked documents retrieved: {sum(r['blocked'] for r in rows)} questions",
            f"Average response time: {sum(r['seconds'] for r in rows) / len(rows):.1f} s",
        ]
    )


def main() -> None:
    settings = get_settings()
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else default_questions(settings.kb_path)
    with path.open(encoding="utf-8-sig", newline="") as file:
        items = list(csv.DictReader(file))
    assistant = build_assistant(settings)
    rows = []
    for item in items:
        rows.append(run_one(assistant, item))
        row = rows[-1]
        print(f"{row['id']} [{row['status']}] score {row['score']}: {row['reason']}", flush=True)
    print(f"\n{summarise(rows)}")


if __name__ == "__main__":
    main()
