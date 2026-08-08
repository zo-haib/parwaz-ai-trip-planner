"""Planner endpoints — the API surface over the existing LangChain/Gemini agent."""

from __future__ import annotations

from fastapi import APIRouter, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, DbSession
from app.core.config import settings
from app.core.response import success_response
from app.middleware.rate_limit import limiter
from app.models.user import User
from app.schemas.planner import PlannerGenerateRequest, TravelChatRequest
from app.schemas.trip import TripRead
from app.services.planner_service import PlannerService

router = APIRouter(prefix="/planner", tags=["Planner"])


@router.post(
    "/generate",
    summary="Generate a full AI trip plan (itinerary, hotels, flights, attractions, "
    "restaurants, weather, budget breakdown, packing list, local tips)",
)
@limiter.limit(settings.RATE_LIMIT_PLANNER)
async def generate(
    request: Request,
    payload: PlannerGenerateRequest,
    db: AsyncSession = DbSession,
    user: User = CurrentUser,
):
    service = PlannerService(db)
    itinerary, markdown, trip, elapsed = await service.generate(user.id, payload)
    return success_response(
        data={
            "trip": TripRead.model_validate(trip) if trip else None,
            "itinerary": itinerary,
            "itinerary_markdown": markdown,
            "generation_seconds": round(elapsed, 2),
        },
        message="Itinerary generated successfully",
    )


@router.post("/chat", summary="Ask the free-form AI travel assistant a question")
@limiter.limit(settings.RATE_LIMIT_PLANNER)
async def chat(request: Request, payload: TravelChatRequest, db: AsyncSession = DbSession, user: User = CurrentUser):
    service = PlannerService(db)
    session_id, answer = await service.chat(payload.session_id, payload.question)
    return success_response(data={"session_id": session_id, "answer": answer})
