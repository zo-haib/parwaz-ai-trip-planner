"""LangChain tool that produces a weather outlook for a destination.

No live weather API is wired up yet (kept out of scope per the project
brief). The tool asks the LLM for a realistic seasonal estimate and
clearly labels it as such, per the system prompt's anti-hallucination rule.
"""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class WeatherToolInput(BaseModel):
    city: str = Field(..., description="Destination city")
    country: str = Field(..., description="Destination country")
    start_date: str = Field(..., description="Trip start date, YYYY-MM-DD")
    end_date: str = Field(..., description="Trip end date, YYYY-MM-DD")


@tool("weather_tool", args_schema=WeatherToolInput)
def weather_tool(city: str, country: str, start_date: str, end_date: str) -> str:
    """Estimate seasonal weather and packing advice for a city and date range.

    Returns a JSON string with current conditions, forecast, average
    temperature, rain probability, humidity, and packing advice. Values
    are clearly labeled as estimates since no live weather feed is used.
    """
    logger.info("weather_tool called for %s, %s (%s to %s)", city, country, start_date, end_date)
    llm = get_llm(temperature=0.3)
    prompt = f"""You are a travel weather expert. Based on typical seasonal climate
patterns (not live data), estimate the weather for {city}, {country} between
{start_date} and {end_date}.

Respond with ONLY a JSON object, no markdown fences, no extra text, with keys:
current, forecast, avg_temperature, rain_probability, humidity, packing_advice.
Every value must be a short string and must explicitly say "estimated" or
"typical for this season" since this is not live weather data."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
    except ValueError:
        logger.warning("weather_tool: falling back to raw text response")
        data = {
            "current": "Unavailable",
            "forecast": response.content[:200],
            "avg_temperature": "Estimate unavailable",
            "rain_probability": "Estimate unavailable",
            "humidity": "Estimate unavailable",
            "packing_advice": "Pack layers and check a live forecast closer to your trip.",
        }
    return json.dumps(data)
