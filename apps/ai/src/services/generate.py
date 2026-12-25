import json
from dataclasses import dataclass, field

from core.access import Mode
from core.chunking import Chunk
from core.company import Company
from core.llm import Models
from prompts.answer import ANSWER_PROMPT, CUSTOMER_RESTRICTED_RULE

STATUSES = {"answered", "not_found", "out_of_scope", "financial_advice", "restricted", "complaint"}


@dataclass(frozen=True)
class Draft:
    status: str = "not_found"
    text: str = ""
    used: list[Chunk] = field(default_factory=list)
    handoff: bool = False


def build_system_prompt(company: Company, mode: Mode) -> str:
    rule = "" if mode == Mode.STAFF else CUSTOMER_RESTRICTED_RULE
    return ANSWER_PROMPT.format(restricted_rule=rule, **company.model_dump())


def generate(
    models: Models, company: Company, question: str, sources: list[Chunk], mode: Mode
) -> Draft:
    """Ask the LLM, then check its reply. Anything unexpected becomes "not_found"."""
    context = "\n\n".join(
        f'<source id="{number}">\n{c.text}\n</source>' for number, c in enumerate(sources, 1)
    )
    system = build_system_prompt(company, mode)
    content = models.chat(system, f"{context}\n\nQuestion: {question}", as_json=True)
    return check_reply(content, sources)


def check_reply(content: str, sources: list[Chunk]) -> Draft:
    try:
        reply = json.loads(content)
        status = reply["status"] if reply["status"] in STATUSES else "not_found"
        text = str(reply.get("answer") or "").strip()
        numbers = [int(n) for n in reply.get("sources") or []]
        handoff = reply.get("handoff") is True
    except (json.JSONDecodeError, KeyError, TypeError, ValueError, AttributeError):
        return Draft()

    # keep only source numbers that really exist
    used = [sources[n - 1] for n in dict.fromkeys(numbers) if 1 <= n <= len(sources)]
    if status == "answered" and not (text and used):
        status = "not_found"  # no answer without a source
    return Draft(status, text, used, handoff)
