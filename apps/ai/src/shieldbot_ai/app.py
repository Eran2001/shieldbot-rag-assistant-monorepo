from fastapi import FastAPI

from api.router import api_router
from core.assistant import Assistant, build_assistant
from core.config import get_settings
from core.errors import register_error_handlers


def create_app(assistant: Assistant | None = None) -> FastAPI:
    app = FastAPI(title="ShieldBot AI Service", docs_url=None, redoc_url=None, openapi_url=None)
    # The index is built before the first request: a service that cannot read its documents must not start.
    app.state.assistant = assistant or build_assistant(get_settings())
    register_error_handlers(app)
    app.include_router(api_router)
    return app
