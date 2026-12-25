import re
from dataclasses import dataclass

from core.documents import Document


@dataclass(frozen=True)
class Chunk:
    id: str
    text: str
    metadata: dict[str, str]


def has_table(text: str) -> bool:
    return any(line.startswith("|") for line in text.splitlines())


def split_sections(body: str) -> list[tuple[str | None, str]]:
    """Split markdown into (section title, text) pairs at ## and ### headings."""
    sections: list[tuple[str | None, str]] = []
    title, parent, lines = None, None, []
    for line in body.splitlines():
        heading = re.match(r"^(#{1,3}) +(.*)", line)
        if not heading:
            lines.append(line)
            continue

        level, name = len(heading.group(1)), heading.group(2).strip()
        if level == 1:
            continue  # the document title is already in the metadata

        sections.append((title, "\n".join(lines).strip()))
        if level == 2:
            parent = title = name
        else:
            title = f"{parent} > {name}" if parent else name
        lines = []

    sections.append((title, "\n".join(lines).strip()))
    return sections


def chunk_document(doc: Document) -> list[Chunk]:
    sections = split_sections(doc.text)

    # a text-only introduction applies to the whole document
    note = ""
    intro = sections[0][1]
    if len(sections) > 1 and intro and not has_table(intro):
        note = intro
        sections = sections[1:]

    chunks: list[Chunk] = []
    for title, content in sections:
        if not content:
            continue
        section = title or "General"
        parts = [f"Document: {doc.metadata['title']}", f"Section: {section}"]
        if note:
            parts.append(f"Document note: {note}")
        parts.append(content)
        chunk_id = f"{doc.metadata['doc_id']}-{len(chunks) + 1:02d}"
        chunks.append(Chunk(chunk_id, "\n\n".join(parts), {**doc.metadata, "section": section}))
    return chunks
