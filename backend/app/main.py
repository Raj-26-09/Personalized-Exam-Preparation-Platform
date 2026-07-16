from fastapi import FastAPI

from app.config.settings import settings
from app.routers.api import api_router

app = FastAPI(title=settings.app_name, debug=settings.debug)
app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["system"])
async def health_check() -> dict[str, str]:
    """Return the service status."""
    return {"status": "ok"}
