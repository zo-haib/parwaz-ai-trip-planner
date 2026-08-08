"""LangChain tool that allocates a total trip budget across categories."""

from __future__ import annotations

import json

from langchain.tools import tool
from pydantic import BaseModel, Field

from parwaz_ai.utils.helpers import get_llm, extract_json
from parwaz_ai.utils.logger import get_logger

logger = get_logger(__name__)

BUDGET_CATEGORIES = (
    "flights",
    "hotels",
    "food",
    "transport",
    "shopping",
    "activities",
    "emergency_reserve",
)


class BudgetToolInput(BaseModel):
    total_budget: float = Field(..., description="Total trip budget")
    currency: str = Field("USD", description="Currency code")
    travelers: int = Field(1, description="Number of travelers")
    duration_days: int = Field(..., description="Trip length in days")
    travel_style: str = Field("Mid-range", description="Budget / Mid-range / Luxury / Backpacker")


@tool("budget_tool", args_schema=BudgetToolInput)
def budget_tool(
    total_budget: float, currency: str, travelers: int, duration_days: int, travel_style: str
) -> str:
    """Allocate a total budget across flights, hotels, food, transport,
    shopping, activities, and an emergency reserve.

    Returns a JSON object with a numeric value per category that sums to
    (approximately) total_budget, plus the currency code.
    """
    logger.info(
        "budget_tool called: total=%s %s, travelers=%s, days=%s, style=%s",
        total_budget, currency, travelers, duration_days, travel_style,
    )
    llm = get_llm(temperature=0.2)
    prompt = f"""Allocate a total trip budget of {total_budget} {currency} for
{travelers} traveler(s) over {duration_days} days, with a "{travel_style}"
travel style, across these categories: flights, hotels, food, transport,
shopping, activities, emergency_reserve.

The values must be numbers that sum to approximately {total_budget}.
Keep emergency_reserve around 5-10% of the total.

Respond with ONLY a JSON object (no markdown fences) with keys:
flights, hotels, food, transport, shopping, activities, emergency_reserve
(all numbers, no currency symbols), and currency (string, "{currency}")."""

    response = llm.invoke(prompt)
    try:
        data = extract_json(response.content)
    except ValueError:
        logger.warning("budget_tool: falling back to even split")
        share = round(total_budget / len(BUDGET_CATEGORIES), 2)
        data = {cat: share for cat in BUDGET_CATEGORIES}
        data["currency"] = currency

    # Guard against missing keys or non-numeric values from the LLM.
    for cat in BUDGET_CATEGORIES:
        try:
            data[cat] = float(data.get(cat, 0))
        except (TypeError, ValueError):
            data[cat] = 0.0
    data["currency"] = data.get("currency", currency)

    return json.dumps(data)
