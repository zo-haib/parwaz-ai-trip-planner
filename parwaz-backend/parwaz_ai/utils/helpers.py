"""Small reusable helpers shared across tools and services."""

from __future__ import annotations

import json
import re
from functools import lru_cache

from langchain_google_genai import ChatGoogleGenerativeAI

from parwaz_ai.config.settings import settings


@lru_cache(maxsize=1)
def get_llm(temperature: float | None = None) -> ChatGoogleGenerativeAI:
    """Return a cached Gemini chat model instance.

    Cached because constructing the client repeatedly is wasteful; all
    tools share one instance unless a custom temperature is requested.
    """
    settings.validate()
    return ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.google_api_key,
        temperature=temperature if temperature is not None else settings.temperature,
    )


def extract_json(text: str) -> dict | list:
    """Extract the first JSON object/array from an LLM response.

    Handles responses wrapped in ```json fences or with stray preamble text.
    """
    fenced = re.search(r"```(?:json)?\s*(.*?)```", text, re.DOTALL)
    candidate = fenced.group(1) if fenced else text

    try:
        return json.loads(candidate)
    except json.JSONDecodeError:
        pass

    # Fall back to locating the outermost braces/brackets.
    for open_ch, close_ch in (("{", "}"), ("[", "]")):
        start = candidate.find(open_ch)
        end = candidate.rfind(close_ch)
        if start != -1 and end != -1 and end > start:
            snippet = candidate[start : end + 1]
            try:
                return json.loads(snippet)
            except json.JSONDecodeError:
                continue

    raise ValueError(f"Could not parse JSON from LLM response: {text[:300]}")


def label_estimate(value: str) -> str:
    """Tag a value as an estimate when it isn't already labeled."""
    value = value.strip()
    if "estimate" in value.lower() or "approx" in value.lower():
        return value
    return f"{value} (estimated)"
