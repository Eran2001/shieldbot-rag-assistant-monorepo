import re
from uuid import uuid4

import chromadb
from rank_bm25 import BM25Okapi

from core.access import Mode, build_filter, is_allowed
from core.chunking import Chunk
from core.llm import Models

# very common words that do not help to find the right chunk
STOPWORDS = set(
    "a an and are as at be by can do does for from have how i if in is it me my of on or "  # noqa: SIM905
    "the to under was what when which who will with you your".split()
)


def tokenize(text: str) -> list[str]:
    return [word for word in re.findall(r"[a-z0-9]+", text.lower()) if word not in STOPWORDS]


class SearchIndex:
    def __init__(self, chunks: list[Chunk], models: Models) -> None:
        self.chunks = chunks
        self._models = models
        self._by_id = {chunk.id: chunk for chunk in chunks}
        self._collection = self._build_vectors()
        # one keyword index per mode, containing only allowed chunks
        self._keywords = {}
        for mode in Mode:
            allowed = [c for c in chunks if is_allowed(c.metadata, mode)]
            self._keywords[mode] = (allowed, BM25Okapi([tokenize(c.text) for c in allowed]))

    def _build_vectors(self) -> chromadb.Collection:
        client = chromadb.EphemeralClient(settings=chromadb.Settings(anonymized_telemetry=False))
        collection = client.create_collection(
            f"shieldbot-{uuid4().hex}", embedding_function=None, metadata={"hnsw:space": "cosine"}
        )
        collection.add(
            ids=[c.id for c in self.chunks],
            documents=[c.text for c in self.chunks],
            metadatas=[c.metadata for c in self.chunks],
            embeddings=self._models.embed([c.text for c in self.chunks]),
        )
        return collection

    def vector(self, query: str, k: int, mode: Mode) -> list[Chunk]:
        result = self._collection.query(
            query_embeddings=self._models.embed([query]), n_results=k, where=build_filter(mode)
        )
        return [self._by_id[chunk_id] for chunk_id in result["ids"][0]]

    def keyword(self, query: str, k: int, mode: Mode) -> list[Chunk]:
        allowed, bm25 = self._keywords[mode]
        scores = bm25.get_scores(tokenize(query))
        best = sorted(range(len(allowed)), key=lambda i: scores[i], reverse=True)[:k]
        return [allowed[i] for i in best if scores[i] > 0]

    def hybrid(self, query: str, k: int, mode: Mode, rrf_k: int = 60) -> list[Chunk]:
        fused: dict[str, float] = {}
        for results in (self.vector(query, k, mode), self.keyword(query, k, mode)):
            for rank, chunk in enumerate(results, 1):
                fused[chunk.id] = fused.get(chunk.id, 0) + 1 / (rrf_k + rank)
        best = sorted(fused, key=fused.__getitem__, reverse=True)[:k]
        return [self._by_id[chunk_id] for chunk_id in best]
