from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_NAME = ".env"


def _repo_root() -> Path:
    # apps/ai/src/core/config.py. A container has a shorter path and takes its keys from the environment.
    parents = Path(__file__).resolve().parents
    return parents[4] if len(parents) > 4 else parents[-1]


ROOT = _repo_root()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ENV_NAME, extra="ignore")

    openai_api_key: SecretStr = Field(min_length=1)
    internal_api_key: SecretStr = Field(min_length=1)
    llm_model: str = Field(min_length=1)
    embedding_model: str = Field(min_length=1)
    kb_dir: Path = Path("apps/ai/sample_kb")
    ai_host: str = "127.0.0.1"
    ai_port: int = 8000

    @property
    def kb_path(self) -> Path:
        return self.kb_dir if self.kb_dir.is_absolute() else ROOT / self.kb_dir


@lru_cache
def get_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as exc:
        problems = "; ".join(f"{str(e['loc'][0]).upper()}: {e['msg']}" for e in exc.errors())
        raise SystemExit(f"Invalid or missing environment variables: {problems}") from None
