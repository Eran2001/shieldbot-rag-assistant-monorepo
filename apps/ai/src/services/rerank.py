import json
import logging

from core.chunking import Chunk
from core.llm import Models
from prompts.rerank import RERANK_PROMPT

log = logging.getLogger(__name__)


def rerank(models: Models, query: str, candidates: list[Chunk], top_n: int) -> list[Chunk]:
    if not candidates:
        return []

    passages = "\n\n".join(
        f'<passage id="{number}">\n{c.text}\n</passage>' for number, c in enumerate(candidates, 1)
    )
    content = models.chat(RERANK_PROMPT, f"Question: {query}\n\n{passages}", as_json=True)
    try:
        scores = {int(item["id"]): float(item["score"]) for item in json.loads(content)["scores"]}
    except (json.JSONDecodeError, KeyError, TypeError, ValueError):
        log.warning("Could not read the reranker reply, keeping the hybrid order")
        return candidates[:top_n]

    # sorted() keeps the hybrid order when two scores are equal
    order = sorted(range(len(candidates)), key=lambda i: scores.get(i + 1, 0), reverse=True)
    return [candidates[i] for i in order[:top_n]]
