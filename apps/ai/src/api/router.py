from fastapi import APIRouter, Depends

from api import answer
from api.deps import verify_internal_key

api_router = APIRouter()


@api_router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


api_router.include_router(answer.router, dependencies=[Depends(verify_internal_key)])
