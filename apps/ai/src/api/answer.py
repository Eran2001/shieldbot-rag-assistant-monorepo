from typing import Annotated

from fastapi import APIRouter, Depends

from api.deps import get_assistant
from api.schemas import AnswerRequest, AnswerResponse, Citation
from core.assistant import Assistant
from core.chunking import Chunk
from services.answer import ask

router = APIRouter(tags=["answer"])


def _citation(chunk: Chunk) -> Citation:
    meta = chunk.metadata
    return Citation(doc_id=meta["doc_id"], title=meta["title"], section=meta["section"], text=chunk.text)


@router.post("/answer")
def answer(body: AnswerRequest, assistant: Annotated[Assistant, Depends(get_assistant)]) -> AnswerResponse:
    result = ask(assistant, body.question, [m.model_dump() for m in body.history], body.mode)
    return AnswerResponse(
        status=result.status,
        answer=result.answer,
        citations=[_citation(c) for c in result.citations],
        handoff=result.handoff,
        search_query=result.search_query,
    )
