"""Schemas for the /trips CRUD endpoints."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TripCreate(BaseModel):
    """Manual trip creation (as opposed to AI-generated via /planner/generate)."""

    destination_country: str = Field(..., min_length=1, max_length=100)
    destination_city: str = Field(..., min_length=1, max_length=100)
    start_date: date
    end_date: date
    travelers: int = Field(1, ge=1, le=50)
    budget: float = Field(..., gt=0)
    currency: str = Field("USD", min_length=3, max_length=10)
    interests: List[str] = Field(default_factory=list)
    travel_style: str = Field("Mid-range", max_length=50)
    hotel_preference: str = Field("Mid-range", max_length=50)
    transportation_preference: str = Field("Public transport", max_length=100)
    itinerary_markdown: str = Field(..., min_length=1)
    estimated_cost: Optional[str] = Field(None, max_length=100)

    @field_validator("end_date")
    @classmethod
    def end_after_start(cls, v: date, info) -> date:
        start = info.data.get("start_date")
        if start and v < start:
            raise ValueError("end_date must be on or after start_date")
        return v


class TripUpdate(BaseModel):
    """All fields optional — PATCH semantics."""

    destination_country: Optional[str] = Field(None, min_length=1, max_length=100)
    destination_city: Optional[str] = Field(None, min_length=1, max_length=100)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    travelers: Optional[int] = Field(None, ge=1, le=50)
    budget: Optional[float] = Field(None, gt=0)
    currency: Optional[str] = Field(None, min_length=3, max_length=10)
    interests: Optional[List[str]] = None
    travel_style: Optional[str] = Field(None, max_length=50)
    hotel_preference: Optional[str] = Field(None, max_length=50)
    transportation_preference: Optional[str] = Field(None, max_length=100)
    itinerary_markdown: Optional[str] = Field(None, min_length=1)
    estimated_cost: Optional[str] = Field(None, max_length=100)


class TripRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    destination_country: str
    destination_city: str
    start_date: date
    end_date: date
    travelers: int
    budget: float
    currency: str
    interests: List[str]
    travel_style: str
    hotel_preference: str
    transportation_preference: str
    itinerary_markdown: str
    itinerary_json: Optional[dict] = None
    estimated_cost: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class TripSummary(BaseModel):
    """Lighter-weight representation for list views."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    destination_country: str
    destination_city: str
    start_date: date
    end_date: date
    travelers: int
    budget: float
    currency: str
    estimated_cost: Optional[str] = None
    created_at: datetime
