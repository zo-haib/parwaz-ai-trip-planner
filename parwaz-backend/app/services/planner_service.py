"""Bridges the FastAPI layer to the existing LangChain + Gemini planner
engine (parwaz_ai package). The agent itself is untouched — this service
only adapts request/response shapes, runs the blocking LangChain calls off
the event loop, times execution, and (optionally) persists the result.
"""

from __future__ import annotations

import time
import uuid
from typing import Optional

from starlette.concurrency import run_in_threadpool

from app.core.exceptions import AIServiceError
from app.core.logging import get_logger
from app.models.trip import Trip
from app.repositories.trip_repository import TripRepository
from app.schemas.planner import PlannerGenerateRequest
from parwaz_ai.models.itinerary import Itinerary
from parwaz_ai.models.trip_request import TripRequest
from parwaz_ai.services.itinerary_service import generate_itinerary, render_markdown_report
from parwaz_ai.services.recommendation_service import TravelChatSession

logger = get_logger(__name__)

# In-memory chat session store. Fine for a single-process deployment;
# swap for a Redis-backed store (see README "Future-Ready Design") once
# the service is horizontally scaled.
_chat_sessions: dict[str, TravelChatSession] = {}


def _to_trip_request(payload: PlannerGenerateRequest) -> TripRequest:
    return TripRequest(
        destination_country=payload.destination_country,
        city=payload.city,
        start_date=payload.start_date,
        end_date=payload.end_date,
        travelers=payload.travelers,
        budget=payload.budget,
        currency=payload.currency,
        group_type=payload.group_type,
        interests=payload.interests,
        hotel_preference=payload.hotel_preference,
        food_preference=payload.food_preference,
        transportation_preference=payload.transportation_preference,
        activity_level=payload.activity_level,
        travel_style=payload.travel_style,
        preferred_language=payload.preferred_language,
    )


class PlannerService:
    def __init__(self, db):
        self.db = db
        self.trips = TripRepository(db)

    async def generate(
        self, user_id: uuid.UUID, payload: PlannerGenerateRequest
    ) -> tuple[Itinerary, str, Optional[Trip], float]:
        request = _to_trip_request(payload)
        started = time.perf_counter()
        try:
            # generate_itinerary makes several blocking Gemini calls — run it
            # in a worker thread so it doesn't block the async event loop.
            itinerary = await run_in_threadpool(generate_itinerary, request)
            markdown = await run_in_threadpool(render_markdown_report, request, itinerary)
        except Exception as exc:  # noqa: BLE001 - surface as a clean API error
            logger.exception("AI itinerary generation failed for %s, %s", payload.city, payload.destination_country)
            raise AIServiceError(
                "The AI trip planner could not generate an itinerary right now. Please try again.",
                error_code="PLANNER_GENERATION_FAILED",
            ) from exc

        elapsed = time.perf_counter() - started
        logger.info(
            "Itinerary generated for %s, %s in %.2fs", payload.city, payload.destination_country, elapsed
        )

        trip: Optional[Trip] = None
        if payload.save_trip:
            trip = await self.trips.create(
                user_id=user_id,
                destination_country=payload.destination_country,
                destination_city=payload.city,
                start_date=payload.start_date,
                end_date=payload.end_date,
                travelers=payload.travelers,
                budget=payload.budget,
                currency=payload.currency,
                interests=payload.interests,
                travel_style=payload.travel_style.value,
                hotel_preference=payload.hotel_preference,
                transportation_preference=payload.transportation_preference,
                itinerary_markdown=markdown,
                itinerary_json=itinerary.model_dump(mode="json"),
                estimated_cost=itinerary.estimated_total_cost,
            )
            await self.db.commit()

        return itinerary, markdown, trip, elapsed

    async def chat(self, session_id: Optional[str], question: str) -> tuple[str, str]:
        sid = session_id or str(uuid.uuid4())
        session = _chat_sessions.get(sid)
        if session is None:
            session = TravelChatSession()
            _chat_sessions[sid] = session

        try:
            answer = await run_in_threadpool(session.ask, question)
        except Exception as exc:  # noqa: BLE001
            logger.exception("AI travel chat failed for session %s", sid)
            raise AIServiceError(
                "The AI travel assistant could not answer right now. Please try again.",
                error_code="CHAT_FAILED",
            ) from exc

        return sid, answer
