from core.llm import Models
from prompts.rewrite import REWRITE_PROMPT

MAX_MESSAGES = 6


def rewrite_question(models: Models, question: str, history: list[dict[str, str]]) -> str:
    if not history:
        return question

    conversation = "\n".join(f"{m['role']}: {m['content']}" for m in history[-MAX_MESSAGES:])
    reply = models.chat(REWRITE_PROMPT, f"Conversation:\n{conversation}\n\nLatest message: {question}")
    return reply.strip() or question
