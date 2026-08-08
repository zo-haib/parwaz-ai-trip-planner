"""Planner endpoint tests. The LangChain/Gemini calls are mocked so the
suite runs deterministically and without a live GOOGLE_API_KEY."""

from __future__ import annotations

import pytest

from app.services import planner_service
from parwaz_ai.models.itinerary import BudgetBreakdown, Itinerary

pytestmark = pytest.mark.asyncio


def _fake_itinerary() -> Itinerary:
    return Itinerary(
        trip_summary="A wonderful 3-day trip to Paris.",
        destination_overview="Paris is the capital of France.",
        budget_overview=BudgetBreakdown(
            flights=800, hotels=600, food=300, transport=100, shopping=100, activities=200, emergency_reserve=100
        ),
        estimated_total_cost="2200.00 USD (estimated)",
    )


async def test_generate_itinerary(client, auth_headers, monkeypatch):
    monkeypatch.setattr(planner_service, "generate_itinerary", lambda request: _fake_itinerary())
    monkeypatch.setattr(
        planner_service, "render_markdown_report", lambda request, itinerary: "# Paris Trip\n\nDetails here."
    )

    resp = await client.post(
        "/planner/generate",
        json={
            "destination_country": "France",
            "city": "Paris",
            "start_date": "2026-12-01",
            "end_date": "2026-12-03",
            "travelers": 1,
            "budget": 2200,
            "currency": "USD",
            "save_trip": True,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 200
    body = resp.json()["data"]
    assert body["itinerary"]["trip_summary"] == "A wonderful 3-day trip to Paris."
    assert body["trip"] is not None
    assert body["trip"]["destination_city"] == "Paris"

    # Confirm it was actually persisted to trip history.
    trips_resp = await client.get("/trips", headers=auth_headers)
    assert trips_resp.json()["data"]["meta"]["total"] == 1


async def test_generate_itinerary_without_saving(client, auth_headers, monkeypatch):
    monkeypatch.setattr(planner_service, "generate_itinerary", lambda request: _fake_itinerary())
    monkeypatch.setattr(
        planner_service, "render_markdown_report", lambda request, itinerary: "# Paris Trip"
    )

    resp = await client.post(
        "/planner/generate",
        json={
            "destination_country": "France",
            "city": "Paris",
            "start_date": "2026-12-01",
            "end_date": "2026-12-03",
            "budget": 2200,
            "save_trip": False,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["data"]["trip"] is None

    trips_resp = await client.get("/trips", headers=auth_headers)
    assert trips_resp.json()["data"]["meta"]["total"] == 0


async def test_generate_itinerary_ai_failure_returns_clean_error(client, auth_headers, monkeypatch):
    def _boom(request):
        raise RuntimeError("Gemini timed out")

    monkeypatch.setattr(planner_service, "generate_itinerary", _boom)

    resp = await client.post(
        "/planner/generate",
        json={
            "destination_country": "France",
            "city": "Paris",
            "start_date": "2026-12-01",
            "end_date": "2026-12-03",
            "budget": 2200,
        },
        headers=auth_headers,
    )
    assert resp.status_code == 502
    assert resp.json()["error_code"] == "PLANNER_GENERATION_FAILED"
