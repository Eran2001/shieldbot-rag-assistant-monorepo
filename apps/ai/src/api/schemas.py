from typing import Literal

from pydantic import BaseModel, Field

from core.access import Mode


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=8000)


class AnswerRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    history: list[Message] = Field(default_factory=list, max_length=50)
    # The Go API decides this from the signed-in user. It is never taken from the browser.
    mode: Mode = Mode.CUSTOMER


class Citation(BaseModel):
    doc_id: str
    title: str
    section: str
    text: str


class AnswerResponse(BaseModel):
    status: str
    answer: str
    citations: list[Citation]
    handoff: bool
    search_query: str
