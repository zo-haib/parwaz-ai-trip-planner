"""LangChain tool that structures locations into a Google-Maps-ready format.

No Google Maps API call is made; this normalizes a list of place names
into the {name, latitude, longitude, address} shape the future frontend
will consume, using the LLM's general knowledge of well-known places.
"""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class MapsToolInput(BaseModel):
    city: str = Field(..., description="Destination city")
    country: str = Field(..., description="Destination country")
    place_names: list[str] = Field(..., description="Names of places to geolocate")


@tool("maps_tool", args_schema=MapsToolInput)
def maps_tool(city: str, country: str, place_names: list[str]) -> str:
    """Normalize a list of place names into Google-Maps-ready location objects.

    Returns a JSON array of {name, latitude, longitude, address}. Set
    latitude/longitude to null when not confidently known rather than
    guessing coordinates.
    """
    logger.info("maps_tool called for %s, %s | places=%s", city, country, place_names)
    llm = get_llm(temperature=0.1)
    places_str = "; ".join(place_names)
    prompt = f"""For these places in {city}, {country}: {places_str}

Provide their approximate address and, ONLY if you are confident, their
latitude/longitude. If unsure of exact coordinates, use null rather than
guessing.

Respond with ONLY a JSON array (no markdown fences) of objects with keys:
name, latitude (number or null), longitude (number or null), address (string)."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
        if isinstance(data, dict):
            data = [data]
    except ValueError:
        logger.warning("maps_tool: falling back to name-only entries")
        data = [{"name": p, "latitude": None, "longitude": None, "address": None} for p in place_names]
    return json.dumps(data)
