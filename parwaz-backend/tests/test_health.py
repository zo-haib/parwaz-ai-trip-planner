import pytest

pytestmark = pytest.mark.asyncio


async def test_health(client):
    resp = await client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["status"] == "ok"


async def test_version(client):
    resp = await client.get("/version")
    assert resp.status_code == 200
    body = resp.json()
    assert body["data"]["app_name"] == "Parwaz AI"


async def test_root(client):
    resp = await client.get("/")
    assert resp.status_code == 200
    assert resp.json()["status"] == "running"
