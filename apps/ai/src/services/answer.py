from collections import Counter
from dataclasses import dataclass

from core.access import Mode, is_allowed
from core.assistant import Assistant
from core.chunking import Chunk
from core.company import Company
from prompts import messages
from services.generate import Draft, generate
from services.rerank import rerank
from services.rewrite import rewrite_question

CANDIDATES = 20
TOP_K = 5


@dataclass(frozen=True)
class Answer:
    status: str
    answer: str
    citations: list[Chunk]
    handoff: bool
    search_query: str
    retrieved: list[Chunk]  # top k, used for the retrieval metrics
    context: list[Chunk]  # what the answering LLM received


def expand_context(chunks: list[Chunk], retrieved: list[Chunk], mode: Mode, min_hits: int = 2) -> list[Chunk]:
    """Parent-document expansion: when at least `min_hits` retrieved chunks come from the same
    document, also give the AI that document's other sections (all documents here are short)."""
    counts = Counter(c.metadata["source"] for c in retrieved)
    wanted = {source for source, count in counts.items() if count >= min_hits}
    have = {c.id for c in retrieved}
    extra = [
        c
        for c in chunks
        if c.metadata["source"] in wanted and c.id not in have and is_allowed(c.metadata, mode)
    ]
    return retrieved + extra


def compose(draft: Draft, company: Company) -> tuple[str, list[Chunk], bool]:
    """Turn the checked reply into what the person reads: (answer, citations, handoff)."""
    status, text = draft.status, draft.text
    handoff = draft.handoff or status == "complaint"
    sourced = bool(text and draft.used)
    values = company.model_dump()
    fixed = {
        "financial_advice": messages.ADVICE_MESSAGE.format(**values),
        "complaint": messages.COMPLAINT_MESSAGE,
        "out_of_scope": messages.OUT_OF_SCOPE_MESSAGE.format(**values),
        "restricted": messages.RESTRICTED_MESSAGE.format(**values),
        "not_found": messages.NOT_FOUND_MESSAGE.format(**values),
    }
    if status == "answered":
        answer = text
    elif status in ("financial_advice", "complaint") and sourced:
        answer = f"{fixed[status]}\n\n{text}"
    else:
        answer = fixed[status]

    citations: list[Chunk] = []
    if status in ("answered", "financial_advice", "complaint") and text:
        unique = {(c.metadata["title"], c.metadata["section"]): c for c in draft.used}
        citations = list(unique.values())
    # refusals do not need the hand-off text (the restricted message already has the hotline)
    if handoff and status not in ("out_of_scope", "restricted"):
        answer = f"{answer}\n\n{messages.HANDOFF_MESSAGE.format(**values)}"
    return answer, citations, handoff


def ask(assistant: Assistant, question: str, history: list[dict[str, str]], mode: Mode) -> Answer:
    models, index = assistant.models, assistant.index
    query = rewrite_question(models, question, history)
    retrieved = rerank(models, query, index.hybrid(query, CANDIDATES, mode), TOP_K)
    context = expand_context(index.chunks, retrieved, mode)
    draft = generate(models, assistant.company, query, context, mode)
    answer, citations, handoff = compose(draft, assistant.company)
    return Answer(draft.status, answer, citations, handoff, query, retrieved, context)
