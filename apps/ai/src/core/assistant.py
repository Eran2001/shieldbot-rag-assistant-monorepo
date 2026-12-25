from dataclasses import dataclass

from core.chunking import chunk_document
from core.company import Company, load_company
from core.config import Settings
from core.documents import load_documents
from core.llm import Models
from core.search import SearchIndex


@dataclass(frozen=True)
class Assistant:
    models: Models
    index: SearchIndex
    company: Company


def build_assistant(settings: Settings, models: Models | None = None) -> Assistant:
    models = models or Models.from_settings(settings)
    company = load_company(settings.kb_path)
    documents = load_documents(settings.kb_path)
    chunks = [chunk for doc in documents for chunk in chunk_document(doc)]
    return Assistant(models, SearchIndex(chunks, models), company)
