from enum import StrEnum

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class ErrorCode(StrEnum):
    LLM_ERROR = "LLM_ERROR"
    UNAUTHORIZED = "UNAUTHORIZED"
    INVALID_REQUEST = "INVALID_REQUEST"


_STATUS = {ErrorCode.LLM_ERROR: 502, ErrorCode.UNAUTHORIZED: 401, ErrorCode.INVALID_REQUEST: 422}


class AppError(Exception):
    def __init__(self, code: ErrorCode, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


def _response(code: ErrorCode, message: str) -> JSONResponse:
    return JSONResponse(status_code=_STATUS[code], content={"error": {"code": code, "message": message}})


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def _app_error(_: Request, exc: AppError) -> JSONResponse:
        return _response(exc.code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        # Field paths only: the input is a customer's message and must not be echoed back.
        fields = ", ".join(".".join(str(part) for part in e["loc"]) for e in exc.errors())
        return _response(ErrorCode.INVALID_REQUEST, f"Invalid request: {fields}.")
