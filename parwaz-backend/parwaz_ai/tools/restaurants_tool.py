"""LangChain tool that recommends restaurants matched to food preference."""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class RestaurantsToolInput(BaseModel):
    city: str = Field(..., description="Destination city")
    country: str = Field(..., description="Destination country")
    food_preference: str = Field("No preference", description="e.g. Halal, Vegetarian, Seafood, Local cuisine")
    currency: str = Field("USD", description="Preferred currency for price estimates")


@tool("restaurants_tool", args_schema=RestaurantsToolInput)
def restaurants_tool(city: str, country: str, food_preference: str, currency: str) -> str:
    """Recommend restaurants in a city matched to the traveler's food preference.

    Returns a JSON array covering local cuisine, the stated dietary
    preference, fine dining, street food, and family-friendly options,
    each with name, cuisine_type, price_range, and notes.
    """
    logger.info("restaurants_tool called for %s, %s | preference=%s", city, country, food_preference)
    llm = get_llm(temperature=0.5)
    prompt = f"""You are a local food expert for {city}, {country}. The traveler's
food preference is: {food_preference}.

Recommend 6-8 restaurants/eateries spanning: local cuisine, options matching
their stated preference, street food, fine dining, and family-friendly spots.

Respond with ONLY a JSON array (no markdown fences) of objects with keys:
name, cuisine_type, price_range (approximate, in {currency}, labeled estimated),
notes (1 short sentence on why it's recommended)."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
        if isinstance(data, dict):
            data = [data]
    except ValueError:
        logger.warning("restaurants_tool: falling back to empty list")
        data = []
    return json.dumps(data)
