"""LangChain tool that recommends attractions matched to traveler interests."""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class AttractionsToolInput(BaseModel):
    city: str = Field(..., description="Destination city")
    country: str = Field(..., description="Destination country")
    interests: list[str] = Field(default_factory=list, description="Traveler interests")


@tool("attractions_tool", args_schema=AttractionsToolInput)
def attractions_tool(city: str, country: str, interests: list[str]) -> str:
    """Recommend attractions in a city matched to the traveler's interests.

    Returns a JSON array covering museums, historical sites, nature,
    beaches, adventure, shopping, hidden gems, and local experiences
    where relevant, each with name, category, description, and an
    optional location with lat/lng if it's well known.
    """
    logger.info("attractions_tool called for %s, %s | interests=%s", city, country, interests)
    llm = get_llm(temperature=0.5)
    interests_str = ", ".join(interests) if interests else "general sightseeing"
    prompt = f"""You are a local expert for {city}, {country}. The traveler is
interested in: {interests_str}.

Recommend 6-10 attractions, mixing well-known highlights with at least one
"hidden gem". Cover relevant categories: museums, historical places, nature,
beaches, adventure, shopping malls, hidden gems, local experiences.

Respond with ONLY a JSON array (no markdown fences) of objects with keys:
name, category, description (1-2 sentences),
location (object with name, latitude, longitude, address - use your best
knowledge for real well-known places; use null for latitude/longitude if unsure)."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
        if isinstance(data, dict):
            data = [data]
    except ValueError:
        logger.warning("attractions_tool: falling back to empty list")
        data = []
    return json.dumps(data)
