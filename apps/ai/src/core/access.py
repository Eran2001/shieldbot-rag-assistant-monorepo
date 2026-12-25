from enum import StrEnum


class Mode(StrEnum):
    CUSTOMER = "customer"
    STAFF = "staff"


def allowed_audiences(mode: Mode) -> list[str]:
    return ["public", "internal"] if mode == Mode.STAFF else ["public"]


def is_allowed(metadata: dict[str, str], mode: Mode) -> bool:
    return metadata.get("status") == "active" and metadata.get("audience") in allowed_audiences(mode)


def build_filter(mode: Mode) -> dict:
    """The same rules, written as a Chroma filter."""
    return {"$and": [{"status": "active"}, {"audience": {"$in": allowed_audiences(mode)}}]}
