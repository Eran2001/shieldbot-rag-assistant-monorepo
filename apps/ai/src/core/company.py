from pathlib import Path

import yaml
from pydantic import BaseModel, ConfigDict

COMPANY_FILE = "company.yaml"


class Company(BaseModel):
    """Who the assistant answers for. It sits with the documents, so another company needs no code change."""

    model_config = ConfigDict(extra="forbid", frozen=True)

    legal_name: str
    name: str
    short_name: str
    about: str
    hotline: str
    handoff: str


def load_company(kb_dir: Path) -> Company:
    path = kb_dir / COMPANY_FILE
    if not path.is_file():
        raise ValueError(f"No {COMPANY_FILE} in {kb_dir}")
    return Company.model_validate(yaml.safe_load(path.read_text(encoding="utf-8")))
