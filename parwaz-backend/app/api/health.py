"""Health check and version endpoints."""

from __future__ import annotations

from fastapi import APIRouter
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import DbSession
from app.core.config import settings
from app.core.response import success_response

router = APIRouter(tags=["Health"])


@router.get("/health", summary="Liveness/readiness check, including DB connectivity")
async def health(db: AsyncSession = DbSession):
    db_ok = True
    try:
        await db.execute(text("SELECT 1"))
    except Exception:  # noqa: BLE001
        db_ok = False

    return success_response(
        data={"status": "ok" if db_ok else "degraded", "database": "up" if db_ok else "down"},
        message="Healthy" if db_ok else "Degraded",
    )


@router.get("/version", summary="API version and environment info")
async def version():
    return success_response(
        data={"app_name": settings.APP_NAME, "environment": settings.APP_ENV, "version": "1.0.0"}
    )
