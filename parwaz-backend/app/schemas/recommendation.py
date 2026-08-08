"""Schemas for the /recommendations endpoints."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class DestinationRecommendation(BaseModel):
    city: str
    country: Optional[str] = None
    trip_count: int


class CountryDestination(BaseModel):
    city: str
    trip_count: int
    avg_budget: Optional[float] = None


class SupportedCountriesResponse(BaseModel):
    countries: list[str]
