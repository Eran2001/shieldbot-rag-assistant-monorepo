from dataclasses import dataclass
from pathlib import Path

import yaml


@dataclass(frozen=True)
class Document:
    text: str
    metadata: dict[str, str]


def load_documents(kb_dir: Path) -> list[Document]:
    documents = []
    for path in sorted(kb_dir.rglob("*.md")):
        if path.name == "README.md":
            continue

        text = path.read_text(encoding="utf-8")
        if not text.startswith("---"):
            # stop loudly: without metadata we cannot know if a document is safe to use
            raise ValueError(f"No front matter in {path.name}")

        _, front_matter, body = text.split("---", 2)
        metadata = {key: str(value) for key, value in yaml.safe_load(front_matter).items()}
        metadata["source"] = path.name
        documents.append(Document(body.strip(), metadata))

    if not documents:
        raise ValueError(f"No documents found in {kb_dir}")
    return documents
