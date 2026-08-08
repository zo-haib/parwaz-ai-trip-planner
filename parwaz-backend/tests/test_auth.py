import pytest

pytestmark = pytest.mark.asyncio


async def test_register_success(client, register_payload):
    resp = await client.post("/auth/register", json=register_payload)
    assert resp.status_code == 201
    body = resp.json()
    assert body["success"] is True
    assert body["data"]["email"] == "ada@example.com"
    assert "hashed_password" not in body["data"]


async def test_register_duplicate_email_rejected(client, register_payload):
    await client.post("/auth/register", json=register_payload)
    resp = await client.post("/auth/register", json=register_payload)
    assert resp.status_code == 409
    assert resp.json()["error_code"] == "EMAIL_TAKEN"


async def test_register_weak_password_rejected(client, register_payload):
    register_payload["password"] = "weak"
    resp = await client.post("/auth/register", json=register_payload)
    assert resp.status_code == 422
    assert resp.json()["error_code"] == "VALIDATION_ERROR"


async def test_login_success_and_get_me(client, register_payload):
    await client.post("/auth/register", json=register_payload)
    resp = await client.post(
        "/auth/login", json={"email": register_payload["email"], "password": register_payload["password"]}
    )
    assert resp.status_code == 200
    tokens = resp.json()["data"]["tokens"]
    assert tokens["access_token"]
    assert tokens["refresh_token"]

    me = await client.get("/users/me", headers={"Authorization": f"Bearer {tokens['access_token']}"})
    assert me.status_code == 200
    assert me.json()["data"]["username"] == register_payload["username"]


async def test_login_wrong_password_rejected(client, register_payload):
    await client.post("/auth/register", json=register_payload)
    resp = await client.post(
        "/auth/login", json={"email": register_payload["email"], "password": "WrongPass1"}
    )
    assert resp.status_code == 401
    assert resp.json()["error_code"] == "INVALID_CREDENTIALS"


async def test_get_me_without_token_rejected(client):
    resp = await client.get("/users/me")
    assert resp.status_code == 401


async def test_refresh_token_flow(client, register_payload):
    await client.post("/auth/register", json=register_payload)
    login_resp = await client.post(
        "/auth/login", json={"email": register_payload["email"], "password": register_payload["password"]}
    )
    refresh_token = login_resp.json()["data"]["tokens"]["refresh_token"]

    refresh_resp = await client.post("/auth/refresh", json={"refresh_token": refresh_token})
    assert refresh_resp.status_code == 200
    new_tokens = refresh_resp.json()["data"]
    assert new_tokens["access_token"]

    # Old refresh token was rotated out — reusing it should now fail.
    reuse_resp = await client.post("/auth/refresh", json={"refresh_token": refresh_token})
    assert reuse_resp.status_code == 401


async def test_logout_revokes_refresh_token(client, register_payload):
    await client.post("/auth/register", json=register_payload)
    login_resp = await client.post(
        "/auth/login", json={"email": register_payload["email"], "password": register_payload["password"]}
    )
    refresh_token = login_resp.json()["data"]["tokens"]["refresh_token"]

    logout_resp = await client.post("/auth/logout", json={"refresh_token": refresh_token})
    assert logout_resp.status_code == 200

    refresh_resp = await client.post("/auth/refresh", json={"refresh_token": refresh_token})
    assert refresh_resp.status_code == 401
