"""Orchestrates every tool + direct LLM calls into a complete Itinerary.

This is the deterministic "run the full pipeline" path used by the AI Trip
Generator feature (workflow steps 1-10 in the project brief). The agent in
agents/planner_agent.py is used separately for free-form chat.
"""

from __future__ import annotations

import json

from parwaz_ai.models.itinerary import (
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
from parwaz_ai.models.trip_request import TripRequest
from parwaz_ai.prompts.planner_prompt import PLANNER_SYSTEM_PROMPT
from parwaz_ai.tools.attractions_tool import attractions_tool
from parwaz_ai.tools.budget_tool import budget_tool
from parwaz_ai.tools.flight_tool import flight_tool
from parwaz_ai.tools.hotel_tool import hotel_tool
from parwaz_ai.tools.packing_tool import packing_tool
from parwaz_ai.tools.restaurants_tool import restaurants_tool
from parwaz_ai.tools.weather_tool import weather_tool
from parwaz_ai.utils.helpers import extract_json, get_llm
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


def _safe_list(data, model_cls):
    items = []
    for entry in data if isinstance(data, list) else []:
        try:
            items.append(model_cls(**entry))
        except Exception as exc:  # noqa: BLE001 - keep pipeline resilient
            logger.warning("Skipping malformed %s entry: %s", model_cls.__name__, exc)
    return items


def _generate_day_by_day(request: TripRequest, attractions: list[AttractionOption]) -> list[DayPlan]:
    """Ask the LLM directly for a coherent day-by-day plan.

    Direct LLM call (not a tool) because the itinerary must be a single,
    internally-consistent narrative sequenced across the whole trip.
    """
    llm = get_llm(temperature=0.6)
    highlight_names = ", ".join(a.name for a in attractions[:12]) or "top local highlights"
    prompt = f"""{PLANNER_SYSTEM_PROMPT}

Build a day-by-day itinerary for a {request.duration_days}-day trip to
{request.city}, {request.destination_country} for a {request.group_type.value}
traveler group ({request.travelers} traveler(s)), interests: {", ".join(request.interests) or "general sightseeing"},
activity level: {request.activity_level.value}, travel style: {request.travel_style.value}.
Consider weaving in these attractions where sensible: {highlight_names}.

Respond with ONLY a JSON array (no markdown fences) of {request.duration_days}
objects, one per day, with keys:
day_number (int, starting at 1), date_label (e.g. "Day 1 - Arrival"),
morning, afternoon, evening (each a short paragraph),
estimated_expense (string, in {request.currency}, labeled estimated),
travel_time_notes (short string),
reason (1 short sentence explaining the day's theme/logic),
locations (array of objects: name, latitude, longitude, address - use null
for lat/lng if unsure)."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
    except ValueError:
        logger.warning("Day-by-day generation failed to parse; returning empty plan")
        return []
    return _safe_list(data, DayPlan)


def _generate_narrative_sections(request: TripRequest) -> dict:
    """Ask the LLM for trip_summary, destination_overview, transportation_notes,
    local_tips, and emergency_information in a single structured call."""
    llm = get_llm(temperature=0.5)
    prompt = f"""{PLANNER_SYSTEM_PROMPT}

For a trip to {request.city}, {request.destination_country}
({request.start_date} to {request.end_date}, {request.travelers} traveler(s),
budget {request.budget} {request.currency}, group type {request.group_type.value},
transportation preference: {request.transportation_preference}),
write the following sections.

Respond with ONLY a JSON object (no markdown fences) with keys:
- trip_summary: 2-3 sentence overview of the trip
- destination_overview: short paragraph on the destination
- transportation_notes: short paragraph on getting around locally
- emergency_information: short paragraph with general emergency guidance
- local_tips: object with keys scams_to_avoid, safety_advice,
  emergency_numbers, local_customs, currency_tips, useful_phrases
  (each an array of 3-5 short strings), and tipping_etiquette,
  best_transportation, sim_card_advice, internet_availability
  (each a short string)."""

    response = llm.invoke(prompt)
    try:
        return extract_json(response.content)
    except ValueError:
        logger.warning("Narrative section generation failed to parse; using fallback text")
        return {
            "trip_summary": f"A {request.duration_days}-day trip to {request.city}, {request.destination_country}.",
            "destination_overview": "Overview unavailable — please retry.",
            "transportation_notes": "Transportation details unavailable — please retry.",
            "emergency_information": "In an emergency, contact local authorities or your embassy.",
            "local_tips": {},
        }


def generate_itinerary(request: TripRequest) -> Itinerary:
    """Run the full Parwaz AI pipeline and return a complete Itinerary."""
    logger.info("Generating itinerary for %s, %s", request.city, request.destination_country)

    weather_raw = extract_json(
        weather_tool.invoke(
            {
                "city": request.city,
                "country": request.destination_country,
                "start_date": str(request.start_date),
                "end_date": str(request.end_date),
            }
        )
    )
    weather = WeatherSummary(**weather_raw) if weather_raw else None

    flights_raw = extract_json(
        flight_tool.invoke(
            {
                "origin_hint": "Not specified",
                "destination_city": request.city,
                "destination_country": request.destination_country,
                "travelers": request.travelers,
                "currency": request.currency,
            }
        )
    )
    flights = _safe_list(flights_raw, FlightOption)

    hotels_raw = extract_json(
        hotel_tool.invoke(
            {
                "city": request.city,
                "country": request.destination_country,
                "travel_style": request.travel_style.value,
                "group_type": request.group_type.value,
                "currency": request.currency,
            }
        )
    )
    hotels = _safe_list(hotels_raw, HotelOption)

    attractions_raw = extract_json(
        attractions_tool.invoke(
            {
                "city": request.city,
                "country": request.destination_country,
                "interests": request.interests,
            }
        )
    )
    attractions = []
    for entry in attractions_raw if isinstance(attractions_raw, list) else []:
        loc = entry.get("location")
        entry = dict(entry)
        entry["location"] = MapLocation(**loc) if isinstance(loc, dict) else None
        try:
            attractions.append(AttractionOption(**entry))
        except Exception as exc:  # noqa: BLE001
            logger.warning("Skipping malformed attraction entry: %s", exc)

    restaurants_raw = extract_json(
        restaurants_tool.invoke(
            {
                "city": request.city,
                "country": request.destination_country,
                "food_preference": request.food_preference,
                "currency": request.currency,
            }
        )
    )
    restaurants = _safe_list(restaurants_raw, RestaurantOption)

    budget_raw = extract_json(
        budget_tool.invoke(
            {
                "total_budget": request.budget,
                "currency": request.currency,
                "travelers": request.travelers,
                "duration_days": request.duration_days,
                "travel_style": request.travel_style.value,
            }
        )
    )
    budget = BudgetBreakdown(**budget_raw)

    packing_raw = extract_json(
        packing_tool.invoke(
            {
                "city": request.city,
                "country": request.destination_country,
                "start_date": str(request.start_date),
                "end_date": str(request.end_date),
                "interests": request.interests,
                "activity_level": request.activity_level.value,
            }
        )
    )
    packing_checklist = packing_raw if isinstance(packing_raw, list) else []

    days = _generate_day_by_day(request, attractions)
    narrative = _generate_narrative_sections(request)

    local_tips_raw = narrative.get("local_tips", {}) or {}
    try:
        local_tips = TravelTips(**local_tips_raw)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Malformed local tips, using empty tips: %s", exc)
        local_tips = TravelTips()

    itinerary = Itinerary(
        trip_summary=narrative.get("trip_summary", ""),
        destination_overview=narrative.get("destination_overview", ""),
        budget_overview=budget,
        flights=flights,
        hotels=hotels,
        days=days,
        restaurants=restaurants,
        attractions=attractions,
        transportation_notes=narrative.get("transportation_notes", ""),
        weather=weather,
        packing_checklist=packing_checklist,
        local_tips=local_tips,
        emergency_information=narrative.get("emergency_information", ""),
        estimated_total_cost=f"{budget.total:,.2f} {request.currency} (estimated)",
    )
    logger.info("Itinerary generation complete for %s", request.city)
    return itinerary


def render_markdown_report(request: TripRequest, itinerary: Itinerary) -> str:
    """Render an Itinerary into the structured Markdown report format
    required by the project brief."""
    lines: list[str] = []
    add = lines.append

    add(f"# Parwaz AI Travel Guide — {request.city}, {request.destination_country}")
    add("")
    add("## Trip Summary")
    add(itinerary.trip_summary)
    add("")
    add("## Destination Overview")
    add(itinerary.destination_overview)
    add("")

    add("## Budget Overview")
    pct = itinerary.budget_overview.as_percentages()
    add(f"Total budget: **{request.budget:,.2f} {request.currency}**")
    add("")
    add("| Category | Amount | % of Budget |")
    add("|---|---|---|")
    for field in ("flights", "hotels", "food", "transport", "shopping", "activities", "emergency_reserve"):
        value = getattr(itinerary.budget_overview, field)
        add(f"| {field.replace('_', ' ').title()} | {value:,.2f} {request.currency} | {pct[field]}% |")
    add(f"| **Total** | **{itinerary.budget_overview.total:,.2f} {request.currency}** | 100% |")
    add("")

    add("## Flight Suggestions")
    for f in itinerary.flights:
        add(f"- **{f.option_type}**: {f.airline}, {f.duration}, {f.stops} — {f.estimated_price}")
    add("")

    add("## Hotel Recommendations")
    for h in itinerary.hotels:
        add(f"### {h.name} ({h.category})")
        add(f"Rating: {h.rating} | Price range: {h.price_range}")
        if h.nearby_attractions:
            add(f"Nearby: {', '.join(h.nearby_attractions)}")
        if h.pros:
            add(f"Pros: {', '.join(h.pros)}")
        if h.cons:
            add(f"Cons: {', '.join(h.cons)}")
        add("")

    add("## Day-by-Day Itinerary")
    for d in itinerary.days:
        add(f"### {d.date_label}")
        add(f"**Morning:** {d.morning}")
        add("")
        add(f"**Afternoon:** {d.afternoon}")
        add("")
        add(f"**Evening:** {d.evening}")
        add("")
        add(f"*Estimated expense: {d.estimated_expense} | Travel notes: {d.travel_time_notes}*")
        add(f"*Why this day: {d.reason}*")
        add("")

    add("## Restaurants")
    for r in itinerary.restaurants:
        add(f"- **{r.name}** ({r.cuisine_type}) — {r.price_range}. {r.notes}")
    add("")

    add("## Attractions")
    for a in itinerary.attractions:
        add(f"- **{a.name}** ({a.category}): {a.description}")
    add("")

    add("## Transportation")
    add(itinerary.transportation_notes)
    add("")

    if itinerary.weather:
        add("## Weather Summary")
        w = itinerary.weather
        add(f"- Current: {w.current}")
        add(f"- Forecast: {w.forecast}")
        add(f"- Average temperature: {w.avg_temperature}")
        add(f"- Rain probability: {w.rain_probability}")
        add(f"- Humidity: {w.humidity}")
        add(f"- Packing advice: {w.packing_advice}")
        add("")

    add("## Packing Checklist")
    for item in itinerary.packing_checklist:
        add(f"- [ ] {item}")
    add("")

    if itinerary.local_tips:
        t = itinerary.local_tips
        add("## Local Tips")
        if t.scams_to_avoid:
            add(f"**Scams to avoid:** {', '.join(t.scams_to_avoid)}")
        if t.safety_advice:
            add(f"**Safety advice:** {', '.join(t.safety_advice)}")
        if t.emergency_numbers:
            add(f"**Emergency numbers:** {', '.join(t.emergency_numbers)}")
        if t.local_customs:
            add(f"**Local customs:** {', '.join(t.local_customs)}")
        if t.currency_tips:
            add(f"**Currency tips:** {', '.join(t.currency_tips)}")
        if t.tipping_etiquette:
            add(f"**Tipping etiquette:** {t.tipping_etiquette}")
        if t.useful_phrases:
            add(f"**Useful phrases:** {', '.join(t.useful_phrases)}")
        if t.best_transportation:
            add(f"**Best transportation:** {t.best_transportation}")
        if t.sim_card_advice:
            add(f"**SIM card advice:** {t.sim_card_advice}")
        if t.internet_availability:
            add(f"**Internet availability:** {t.internet_availability}")
        add("")

    add("## Emergency Information")
    add(itinerary.emergency_information)
    add("")

    add("## Estimated Total Cost")
    add(itinerary.estimated_total_cost)

    return "\n".join(lines)
