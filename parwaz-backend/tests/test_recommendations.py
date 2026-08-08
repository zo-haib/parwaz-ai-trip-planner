import pytest

pytestmark = pytest.mark.asyncio


async def test_popular_falls_back_when_no_trips(client):
    resp = await client.get("/recommendations/popular")
    assert resp.status_code == 200
    assert len(resp.json()["data"]) > 0


async def test_supported_countries(client):
    resp = await client.get("/recommendations/supported-countries")
    assert resp.status_code == 200
    assert "Japan" in resp.json()["data"]["countries"]


async def test_popular_reflects_saved_trips(client, auth_headers):
    payload = {
        "destination_country": "Japan",
        "destination_city": "Tokyo",
        "start_date": "2026-11-10",
        "end_date": "2026-11-15",
        "budget": 3000,
        "currency": "USD",
        "travel_style": "Mid-range",
        "hotel_preference": "Mid-range",
        "transportation_preference": "Public transport",
        "itinerary_markdown": "# Tokyo",
    }
    await client.post("/trips", json=payload, headers=auth_headers)

    resp = await client.get("/recommendations/popular")
    data = resp.json()["data"]
    assert any(d["city"] == "Tokyo" for d in data)
