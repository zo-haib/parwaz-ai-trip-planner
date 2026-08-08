"""LangChain tool that recommends hotels matched to travel style and budget."""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class HotelToolInput(BaseModel):
    city: str = Field(..., description="Destination city")
    country: str = Field(..., description="Destination country")
    travel_style: str = Field(..., description="Budget / Mid-range / Luxury / Backpacker")
    group_type: str = Field(..., description="Solo / Couple / Family / Friends")
    currency: str = Field("USD", description="Preferred currency for price estimates")


@tool("hotel_tool", args_schema=HotelToolInput)
def hotel_tool(city: str, country: str, travel_style: str, group_type: str, currency: str) -> str:
    """Recommend 3-4 hotels in a city matched to travel style and group type.

    Returns a JSON array of hotel objects with name, category, rating,
    price_range, nearby_attractions, pros, and cons. Prices and ratings
    are estimates based on general knowledge, not live listings.
    """
    logger.info("hotel_tool called for %s, %s (%s, %s)", city, country, travel_style, group_type)
    llm = get_llm(temperature=0.5)
    prompt = f"""You are a hotel recommendation expert for {city}, {country}.
The traveler group type is "{group_type}" and travel style/budget is "{travel_style}".

Recommend 3-4 real or realistic hotel options spanning nearby neighborhoods.

Respond with ONLY a JSON array (no markdown fences) of objects with keys:
name, category (Budget/Mid-range/Luxury/Backpacker/Business/Family),
rating (e.g. "4.3/5 (estimated)"), price_range (in {currency}, labeled estimated),
nearby_attractions (array of strings), pros (array of strings), cons (array of strings)."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
        if isinstance(data, dict):
            data = [data]
    except ValueError:
        logger.warning("hotel_tool: falling back to empty list")
        data = []
    return json.dumps(data)
