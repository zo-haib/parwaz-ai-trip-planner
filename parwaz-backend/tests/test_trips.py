import pytest

pytestmark = pytest.mark.asyncio


def _trip_payload(**overrides):
    payload = {
        "destination_country": "Japan",
        "destination_city": "Tokyo",
        "start_date": "2026-11-10",
        "end_date": "2026-11-15",
        "travelers": 2,
        "budget": 3000,
        "currency": "USD",
        "interests": ["Food", "History"],
        "travel_style": "Mid-range",
        "hotel_preference": "Mid-range",
        "transportation_preference": "Public transport",
        "itinerary_markdown": "# Tokyo trip\n\nDay 1: Arrival.",
        "estimated_cost": "3000 USD (estimated)",
    }
    payload.update(overrides)
    return payload


async def test_create_and_get_trip(client, auth_headers):
    resp = await client.post("/trips", json=_trip_payload(), headers=auth_headers)
    assert resp.status_code == 201
    trip = resp.json()["data"]
    assert trip["destination_city"] == "Tokyo"

    get_resp = await client.get(f"/trips/{trip['id']}", headers=auth_headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["data"]["id"] == trip["id"]


async def test_create_trip_invalid_dates_rejected(client, auth_headers):
    resp = await client.post(
        "/trips", json=_trip_payload(start_date="2026-11-15", end_date="2026-11-10"), headers=auth_headers
    )
    assert resp.status_code == 422


async def test_list_trips_paginated(client, auth_headers):
    for city in ("Tokyo", "Paris", "Rome"):
        await client.post("/trips", json=_trip_payload(destination_city=city), headers=auth_headers)

    resp = await client.get("/trips", params={"page": 1, "page_size": 2}, headers=auth_headers)
    body = resp.json()["data"]
    assert len(body["items"]) == 2
    assert body["meta"]["total"] == 3
    assert body["meta"]["total_pages"] == 2


async def test_update_trip(client, auth_headers):
    create_resp = await client.post("/trips", json=_trip_payload(), headers=auth_headers)
    trip_id = create_resp.json()["data"]["id"]

    patch_resp = await client.patch(f"/trips/{trip_id}", json={"budget": 5000}, headers=auth_headers)
    assert patch_resp.status_code == 200
    assert patch_resp.json()["data"]["budget"] == 5000


async def test_delete_trip(client, auth_headers):
    create_resp = await client.post("/trips", json=_trip_payload(), headers=auth_headers)
    trip_id = create_resp.json()["data"]["id"]

    delete_resp = await client.delete(f"/trips/{trip_id}", headers=auth_headers)
    assert delete_resp.status_code == 200

    get_resp = await client.get(f"/trips/{trip_id}", headers=auth_headers)
    assert get_resp.status_code == 404
    assert get_resp.json()["error_code"] == "TRIP_NOT_FOUND"


async def test_trip_not_visible_to_other_user(client, auth_headers, register_payload):
    create_resp = await client.post("/trips", json=_trip_payload(), headers=auth_headers)
    trip_id = create_resp.json()["data"]["id"]

    other_user = {**register_payload, "username": "other_user", "email": "other@example.com"}
    await client.post("/auth/register", json=other_user)
    login_resp = await client.post(
        "/auth/login", json={"email": other_user["email"], "password": other_user["password"]}
    )
    other_headers = {"Authorization": f"Bearer {login_resp.json()['data']['tokens']['access_token']}"}

    resp = await client.get(f"/trips/{trip_id}", headers=other_headers)
    assert resp.status_code == 403
    assert resp.json()["error_code"] == "TRIP_ACCESS_DENIED"
