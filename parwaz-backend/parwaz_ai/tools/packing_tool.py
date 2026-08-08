"""LangChain tool that generates a packing checklist for a trip."""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)


class PackingToolInput(BaseModel):
    city: str = Field(..., description="Destination city")
    country: str = Field(..., description="Destination country")
    start_date: str = Field(..., description="Trip start date, YYYY-MM-DD")
    end_date: str = Field(..., description="Trip end date, YYYY-MM-DD")
    interests: list[str] = Field(default_factory=list, description="Planned activities/interests")
    activity_level: str = Field("Moderate", description="Relaxed / Moderate / Active / Intense")


@tool("packing_tool", args_schema=PackingToolInput)
def packing_tool(
    city: str, country: str, start_date: str, end_date: str, interests: list[str], activity_level: str
) -> str:
    """Generate a packing checklist based on season, trip duration, and planned activities.

    Returns a JSON array of short packing-item strings, grouped implicitly
    by including category-relevant items (clothing, documents, gear, etc.).
    """
    logger.info("packing_tool called for %s, %s (%s to %s)", city, country, start_date, end_date)
    llm = get_llm(temperature=0.4)
    interests_str = ", ".join(interests) if interests else "general sightseeing"
    prompt = f"""Build a packing checklist for a trip to {city}, {country} from
{start_date} to {end_date}. Planned activities/interests: {interests_str}.
Activity level: {activity_level}.

Consider typical seasonal weather for those dates, trip duration, and the
activities listed. Include documents, clothing, gear, and health/toiletry
essentials.

Respond with ONLY a JSON array of short strings (no markdown fences),
12-20 items, e.g. ["Passport and printed visa copy", "Lightweight rain jacket"]."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
        if not isinstance(data, list):
            data = [str(data)]
    except ValueError:
        logger.warning("packing_tool: falling back to a generic checklist")
        data = [
            "Passport and travel documents",
            "Phone charger and travel adapter",
            "Comfortable walking shoes",
            "Weather-appropriate clothing",
            "Basic first-aid kit",
        ]
    return json.dumps(data)
