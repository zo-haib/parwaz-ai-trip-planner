"""Schemas for the /planner endpoints."""

from __future__ import annotations

import uuid
from datetime import date
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator

from app.schemas.itinerary import Itinerary
from parwaz_ai.models.trip_request import ActivityLevel, TravelerGroup, TravelStyle


class PlannerGenerateRequest(BaseModel):
    """Input for POST /planner/generate — mirrors parwaz_ai.models.trip_request.TripRequest."""

    destination_country: str = Field(..., min_length=1, max_length=100)
    city: str = Field(..., min_length=1, max_length=100)
    start_date: date
    end_date: date
    travelers: int = Field(1, ge=1, le=50)
    budget: float = Field(..., gt=0)
    currency: str = Field("USD", min_length=3, max_length=10)
    group_type: TravelerGroup = TravelerGroup.SOLO
    interests: List[str] = Field(default_factory=list)
    hotel_preference: str = Field("Mid-range", max_length=50)
    food_preference: str = Field("No preference", max_length=100)
    transportation_preference: str = Field("Public transport", max_length=100)
    activity_level: ActivityLevel = ActivityLevel.MODERATE
    travel_style: TravelStyle = TravelStyle.MID_RANGE
    preferred_language: str = Field("English", max_length=50)
    save_trip: bool = Field(True, description="Persist the generated itinerary to the user's trip history")

    @field_validator("end_date")
    @classmethod
    def end_after_start(cls, v: date, info) -> date:
        start = info.data.get("start_date")
        if start and v < start:
            raise ValueError("end_date must be on or after start_date")
        return v

    @field_validator("currency")
    @classmethod
    def currency_upper(cls, v: str) -> str:
        return v.upper()


class PlannerGenerateResponse(BaseModel):
    trip_id: Optional[uuid.UUID] = None
    itinerary: Itinerary
    itinerary_markdown: str
    generation_seconds: float


class TravelChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = Field(
        None, description="Reuse an existing chat session id to keep conversational context."
    )


class TravelChatResponse(BaseModel):
    session_id: str
    answer: str
