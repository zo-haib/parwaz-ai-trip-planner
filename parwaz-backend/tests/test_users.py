import pytest

pytestmark = pytest.mark.asyncio


async def test_update_profile(client, auth_headers):
    resp = await client.patch("/users/me", json={"country": "France", "language": "French"}, headers=auth_headers)
    assert resp.status_code == 200
    body = resp.json()["data"]
    assert body["country"] == "France"
    assert body["language"] == "French"


async def test_update_profile_partial_leaves_other_fields(client, auth_headers):
    before = (await client.get("/users/me", headers=auth_headers)).json()["data"]
    resp = await client.patch("/users/me", json={"country": "Japan"}, headers=auth_headers)
    after = resp.json()["data"]
    assert after["country"] == "Japan"
    assert after["username"] == before["username"]
