"""Pydantic models describing the traveler's input to Parwaz AI."""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class TravelerGroup(str, Enum):
    SOLO = "Solo"
    COUPLE = "Couple"
    FAMILY = "Family"
    FRIENDS = "Friends"


class ActivityLevel(str, Enum):
    RELAXED = "Relaxed"
    MODERATE = "Moderate"
    ACTIVE = "Active"
    INTENSE = "Intense"


class TravelStyle(str, Enum):
    BUDGET = "Budget"
    MID_RANGE = "Mid-range"
    LUXURY = "Luxury"
    BACKPACKER = "Backpacker"


class TripRequest(BaseModel):
    """Everything Parwaz AI needs to build a personalized itinerary."""

    destination_country: str = Field(..., description="Destination country")
    city: str = Field(..., description="Destination city")
    start_date: date = Field(..., description="Travel start date")
    end_date: date = Field(..., description="Travel end date")
    travelers: int = Field(1, ge=1, description="Number of travelers")
    budget: float = Field(..., gt=0, description="Total trip budget")
    currency: str = Field("USD", description="Currency code, e.g. USD, EUR, PKR")
    group_type: TravelerGroup = TravelerGroup.SOLO
    interests: list[str] = Field(default_factory=list)
    hotel_preference: str = Field("Mid-range", description="Budget / Mid-range / Luxury / Backpacker")
    food_preference: str = Field("No preference", description="e.g. Halal, Vegetarian, Local cuisine")
    transportation_preference: str = Field("Public transport", description="Preferred way to get around")
    activity_level: ActivityLevel = ActivityLevel.MODERATE
    travel_style: TravelStyle = TravelStyle.MID_RANGE
    preferred_language: str = Field("English", description="Preferred language for the report")

    @field_validator("end_date")
    @classmethod
    def end_after_start(cls, v: date, info) -> date:
        start = info.data.get("start_date")
        if start and v < start:
            raise ValueError("end_date must be on or after start_date")
        return v

    @property
    def duration_days(self) -> int:
        return (self.end_date - self.start_date).days + 1

    @property
    def is_supported_country(self) -> bool:
        from parwaz_ai.config.settings import SUPPORTED_COUNTRIES

        return self.destination_country.strip().lower() in {
            c.lower() for c in SUPPORTED_COUNTRIES
        }
