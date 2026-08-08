import pytest

pytestmark = pytest.mark.asyncio


async def test_add_and_list_favorite(client, auth_headers):
    resp = await client.post(
        "/favorites",
        json={"favorite_type": "hotel", "name": "The Ritz", "city": "Paris", "country": "France"},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    favorite = resp.json()["data"]
    assert favorite["name"] == "The Ritz"

    list_resp = await client.get("/favorites", headers=auth_headers)
    assert list_resp.status_code == 200
    assert len(list_resp.json()["data"]) == 1


async def test_filter_favorites_by_type(client, auth_headers):
    await client.post(
        "/favorites", json={"favorite_type": "hotel", "name": "Hotel A"}, headers=auth_headers
    )
    await client.post(
        "/favorites", json={"favorite_type": "restaurant", "name": "Restaurant B"}, headers=auth_headers
    )

    resp = await client.get("/favorites", params={"favorite_type": "restaurant"}, headers=auth_headers)
    data = resp.json()["data"]
    assert len(data) == 1
    assert data[0]["name"] == "Restaurant B"


async def test_favorite_trip_requires_trip_id(client, auth_headers):
    resp = await client.post(
        "/favorites", json={"favorite_type": "trip", "name": "My Tokyo trip"}, headers=auth_headers
    )
    assert resp.status_code == 422


async def test_delete_favorite(client, auth_headers):
    create_resp = await client.post(
        "/favorites", json={"favorite_type": "attraction", "name": "Eiffel Tower"}, headers=auth_headers
    )
    favorite_id = create_resp.json()["data"]["id"]

    delete_resp = await client.delete(f"/favorites/{favorite_id}", headers=auth_headers)
    assert delete_resp.status_code == 200

    list_resp = await client.get("/favorites", headers=auth_headers)
    assert list_resp.json()["data"] == []
