"""Pydantic models describing Parwaz AI's structured trip output."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field, field_validator


class MapLocation(BaseModel):
    name: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: Optional[str] = None


class DayPlan(BaseModel):
    day_number: int
    date_label: str
    morning: str
    afternoon: str
    evening: str
    estimated_expense: str
    travel_time_notes: str
    reason: str
    locations: list[MapLocation] = Field(default_factory=list)


class HotelOption(BaseModel):
    name: str
    category: str
    rating: str
    price_range: str
    nearby_attractions: list[str] = Field(default_factory=list)
    pros: list[str] = Field(default_factory=list)
    cons: list[str] = Field(default_factory=list)


class FlightOption(BaseModel):
    option_type: str  # Cheapest / Fastest / Balanced
    airline: str
    duration: str
    stops: str
    estimated_price: str

    @field_validator("stops", mode="before")
    @classmethod
    def coerce_stops_to_str(cls, v):
        # Gemini sometimes returns this as an int (0, 1, 2...) since it's
        # semantically a count. Coerce rather than reject, so a formatting
        # quirk in the model's output doesn't silently drop the whole
        # flight option.
        if isinstance(v, int):
            return "Nonstop" if v == 0 else f"{v} stop{'s' if v > 1 else ''}"
        return v


class RestaurantOption(BaseModel):
    name: str
    cuisine_type: str
    price_range: str
    notes: str


class AttractionOption(BaseModel):
    name: str
    category: str
    description: str
    location: Optional[MapLocation] = None


class BudgetBreakdown(BaseModel):
    flights: float = 0
    hotels: float = 0
    food: float = 0
    transport: float = 0
    shopping: float = 0
    activities: float = 0
    emergency_reserve: float = 0
    currency: str = "USD"

    @property
    def total(self) -> float:
        return (
            self.flights
            + self.hotels
            + self.food
            + self.transport
            + self.shopping
            + self.activities
            + self.emergency_reserve
        )

    def as_percentages(self) -> dict[str, float]:
        total = self.total or 1
        return {
            "flights": round(self.flights / total * 100, 1),
            "hotels": round(self.hotels / total * 100, 1),
            "food": round(self.food / total * 100, 1),
            "transport": round(self.transport / total * 100, 1),
            "shopping": round(self.shopping / total * 100, 1),
            "activities": round(self.activities / total * 100, 1),
            "emergency_reserve": round(self.emergency_reserve / total * 100, 1),
        }


class WeatherSummary(BaseModel):
    current: str
    forecast: str
    avg_temperature: str
    rain_probability: str
    humidity: str
    packing_advice: str


class TravelTips(BaseModel):
    scams_to_avoid: list[str] = Field(default_factory=list)
    safety_advice: list[str] = Field(default_factory=list)
    emergency_numbers: list[str] = Field(default_factory=list)
    local_customs: list[str] = Field(default_factory=list)
    currency_tips: list[str] = Field(default_factory=list)
    tipping_etiquette: str = ""
    useful_phrases: list[str] = Field(default_factory=list)
    best_transportation: str = ""
    sim_card_advice: str = ""
    internet_availability: str = ""


class Itinerary(BaseModel):
    """The complete Parwaz AI travel guide for a single trip."""

    trip_summary: str
    destination_overview: str
    budget_overview: BudgetBreakdown
    flights: list[FlightOption] = Field(default_factory=list)
    hotels: list[HotelOption] = Field(default_factory=list)
    days: list[DayPlan] = Field(default_factory=list)
    restaurants: list[RestaurantOption] = Field(default_factory=list)
    attractions: list[AttractionOption] = Field(default_factory=list)
    transportation_notes: str = ""
    weather: Optional[WeatherSummary] = None
    packing_checklist: list[str] = Field(default_factory=list)
    local_tips: Optional[TravelTips] = None
    emergency_information: str = ""
    estimated_total_cost: str = ""
