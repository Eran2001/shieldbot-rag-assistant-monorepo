import json

import pytest
from fastapi.testclient import TestClient

from core.access import Mode
from core.assistant import build_assistant
from core.config import Settings, get_settings
from services.answer import ask
from shieldbot_ai.app import create_app

PUBLIC = "waiting period"
SECRET = "commission rate"


class FakeModels:
    def __init__(self, reply: dict) -> None:
        self.reply = reply

    def embed(self, texts):
        return [[float(PUBLIC in t), float(SECRET in t), 1.0] for t in texts]

    def chat(self, system, user, *, as_json=False):
        if "You rank passages" in system:
            return json.dumps({"scores": []})
        return json.dumps(self.reply)


def write_doc(folder, name, audience, status, body):
    front = f"doc_id: {name}\ntitle: {name}\naudience: {audience}\nstatus: {status}"
    (folder / f"{name}.md").write_text(f"---\n{front}\n---\n## Rules\n{body}\n", encoding="utf-8")


@pytest.fixture
def settings(tmp_path):
    write_doc(tmp_path, "health", "public", "active", f"The {PUBLIC} is 12 months.")
    write_doc(tmp_path, "old", "public", "superseded", f"The {PUBLIC} was 24 months.")
    write_doc(tmp_path, "agents", "internal", "active", f"The {SECRET} is 10%.")
    (tmp_path / "company.yaml").write_text(
        "legal_name: Test Ltd\nname: Test\nshort_name: Test\nabout: a test company\n"
        "hotline: '555 0100'\nhandoff: Call 555 0100.\n",
        encoding="utf-8",
    )
    return Settings(
        _env_file=None,
        openai_api_key="test",
        internal_api_key="secret",
        llm_model="m",
        embedding_model="e",
        kb_dir=tmp_path,
    )


def reply(status="answered", sources=(1,)):
    return {"status": status, "answer": "12 months.", "sources": list(sources), "handoff": False}


@pytest.mark.parametrize("mode, expected", [(Mode.CUSTOMER, {"health"}), (Mode.STAFF, {"health", "agents"})])
def test_search_only_returns_allowed_documents(settings, mode, expected):
    assistant = build_assistant(settings, FakeModels(reply()))
    result = ask(assistant, f"{PUBLIC} {SECRET}", [], mode)
    assert {c.metadata["doc_id"] for c in result.context} == expected


def test_answer_without_a_real_source_becomes_not_found(settings):
    assistant = build_assistant(settings, FakeModels(reply(sources=[9])))
    result = ask(assistant, PUBLIC, [], Mode.CUSTOMER)
    assert result.status == "not_found"
    assert result.citations == []


def test_complaint_always_offers_a_person(settings):
    assistant = build_assistant(settings, FakeModels(reply("complaint", [])))
    result = ask(assistant, "I am angry", [], Mode.CUSTOMER)
    assert result.handoff
    assert "Call 555 0100." in result.answer


@pytest.fixture
def client(settings):
    app = create_app(build_assistant(settings, FakeModels(reply())))
    app.dependency_overrides[get_settings] = lambda: settings
    return TestClient(app)


def test_answer_needs_the_internal_key(client):
    assert client.post("/answer", json={"question": PUBLIC}).status_code == 401
    assert client.get("/health").status_code == 200


def test_answer_returns_citations(client):
    response = client.post("/answer", json={"question": PUBLIC}, headers={"X-Internal-Key": "secret"})
    assert response.status_code == 200
    assert response.json()["citations"][0]["doc_id"] == "health"
