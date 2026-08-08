"""Re-exports the structured Itinerary model produced by the existing
LangChain/Gemini engine (parwaz_ai.models.itinerary) so it can be used
directly as a FastAPI response model without duplicating field definitions."""

from __future__ import annotations

from parwaz_ai.models.itinerary import (  # noqa: F401
    AttractionOption,
    BudgetBreakdown,
    DayPlan,
    FlightOption,
    HotelOption,
    Itinerary,
    MapLocation,
    RestaurantOption,
    TravelTips,
    WeatherSummary,
)

__all__ = [
    "Itinerary",
    "BudgetBreakdown",
    "DayPlan",
    "FlightOption",
    "HotelOption",
    "MapLocation",
    "RestaurantOption",
    "AttractionOption",
    "WeatherSummary",
    "TravelTips",
]
