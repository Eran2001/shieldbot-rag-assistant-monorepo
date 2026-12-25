from openai import OpenAI, OpenAIError

from core.config import Settings
from core.errors import AppError, ErrorCode


class Models:
    def __init__(self, client: OpenAI, llm_model: str, embedding_model: str) -> None:
        self._client = client
        self._llm_model = llm_model
        self._embedding_model = embedding_model

    @classmethod
    def from_settings(cls, settings: Settings) -> "Models":
        client = OpenAI(api_key=settings.openai_api_key.get_secret_value(), timeout=60, max_retries=3)
        return cls(client, settings.llm_model, settings.embedding_model)

    def chat(self, system: str, user: str, *, as_json: bool = False) -> str:
        extra = {"response_format": {"type": "json_object"}} if as_json else {}
        try:
            response = self._client.chat.completions.create(
                model=self._llm_model,
                temperature=0,
                messages=[{"role": "system", "content": system}, {"role": "user", "content": user}],
                **extra,
            )
        except OpenAIError as exc:
            raise AppError(ErrorCode.LLM_ERROR, "The language model could not be reached.") from exc
        return response.choices[0].message.content or ""

    def embed(self, texts: list[str]) -> list[list[float]]:
        try:
            response = self._client.embeddings.create(model=self._embedding_model, input=texts)
        except OpenAIError as exc:
            raise AppError(ErrorCode.LLM_ERROR, "The embedding model could not be reached.") from exc
        return [item.embedding for item in response.data]
