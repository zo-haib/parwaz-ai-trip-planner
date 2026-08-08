"""Shared pytest fixtures.

Tests run against an in-memory SQLite database (via aiosqlite) rather than
requiring a live PostgreSQL instance. The ORM models use SQLAlchemy 2.0
variant types (Uuid, JSON-with-postgresql-variant) specifically so this
works — production still gets native UUID/ARRAY/JSONB on PostgreSQL.
"""

from __future__ import annotations

import os

# Environment must be set before `app.core.config` is imported anywhere.
os.environ.setdefault("SECRET_KEY", "test-secret-key-not-for-production")
os.environ.setdefault("DATABASE_URL", "postgresql+psycopg://unused:unused@localhost/unused")
os.environ.setdefault("GOOGLE_API_KEY", "test-key")
os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("DEBUG", "false")

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.main import app

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

test_engine = create_async_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestSessionLocal = async_sessionmaker(bind=test_engine, class_=AsyncSession, expire_on_commit=False)


@pytest_asyncio.fixture
async def db_session():
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with TestSessionLocal() as session:
        yield session

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture
async def client(db_session):
    async def _override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db

    # Reset the in-memory rate limiter between tests so one test's requests
    # don't trip limits for the next.
    app.state.limiter.reset()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest.fixture
def register_payload():
    return {
        "first_name": "Ada",
        "last_name": "Lovelace",
        "username": "ada_lovelace",
        "email": "ada@example.com",
        "password": "StrongPass1",
        "country": "United Kingdom",
        "preferred_currency": "USD",
        "language": "English",
    }


@pytest_asyncio.fixture
async def auth_headers(client, register_payload):
    """Registers a user and returns Authorization headers for it."""
    await client.post("/auth/register", json=register_payload)
    login_resp = await client.post(
        "/auth/login", json={"email": register_payload["email"], "password": register_payload["password"]}
    )
    access_token = login_resp.json()["data"]["tokens"]["access_token"]
    return {"Authorization": f"Bearer {access_token}"}
