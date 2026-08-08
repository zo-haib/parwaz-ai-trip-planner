"""Destination recommendation endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import DbSession
from app.core.response import success_response
from app.services.recommendation_service import RecommendationService

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get("/popular", summary="Most popular destinations by all-time saved-trip count")
async def popular(limit: int = Query(10, ge=1, le=50), db: AsyncSession = DbSession):
    data = await RecommendationService(db).popular(limit=limit)
    return success_response(data=data)


@router.get("/trending", summary="Destinations trending in the last N days")
async def trending(
    limit: int = Query(10, ge=1, le=50),
    days: int = Query(30, ge=1, le=365),
    db: AsyncSession = DbSession,
):
    data = await RecommendationService(db).trending(limit=limit, days=days)
    return success_response(data=data)


@router.get("/country/{country}", summary="Top cities within a specific country")
async def by_country(country: str, limit: int = Query(20, ge=1, le=100), db: AsyncSession = DbSession):
    data = await RecommendationService(db).by_country(country, limit=limit)
    return success_response(data=data)


@router.get("/supported-countries", summary="Countries with the highest-quality AI planner coverage")
async def supported_countries(db: AsyncSession = DbSession):
    data = RecommendationService(db).supported_countries()
    return success_response(data={"countries": data})
