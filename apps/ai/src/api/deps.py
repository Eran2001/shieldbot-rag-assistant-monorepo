import hmac
from typing import Annotated

from fastapi import Depends, Header, Request

from core.assistant import Assistant
from core.config import Settings, get_settings
from core.errors import AppError, ErrorCode


def get_assistant(request: Request) -> Assistant:
    return request.app.state.assistant


def verify_internal_key(
    settings: Annotated[Settings, Depends(get_settings)],
    x_internal_key: Annotated[str | None, Header()] = None,
) -> None:
    expected = settings.internal_api_key.get_secret_value().encode()
    if x_internal_key is None or not hmac.compare_digest(x_internal_key.encode(), expected):
        raise AppError(ErrorCode.UNAUTHORIZED, "Missing or invalid internal key.")
