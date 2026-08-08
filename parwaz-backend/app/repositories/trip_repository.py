"""Data-access layer for Trip records."""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.trip import Trip


class TripRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, **kwargs) -> Trip:
        trip = Trip(**kwargs)
        self.db.add(trip)
        await self.db.flush()
        await self.db.refresh(trip)
        return trip

    async def get_by_id(self, trip_id: uuid.UUID) -> Trip | None:
        return await self.db.get(Trip, trip_id)

    async def list_for_user(self, user_id: uuid.UUID, page: int = 1, page_size: int = 20) -> tuple[list[Trip], int]:
        count_result = await self.db.execute(
            select(func.count()).select_from(Trip).where(Trip.user_id == user_id)
        )
        total = count_result.scalar_one()

        result = await self.db.execute(
            select(Trip)
            .where(Trip.user_id == user_id)
            .order_by(Trip.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(result.scalars().all()), total

    async def update(self, trip: Trip, **fields) -> Trip:
        for key, value in fields.items():
            if value is not None:
                setattr(trip, key, value)
        await self.db.flush()
        await self.db.refresh(trip)
        return trip

    async def delete(self, trip: Trip) -> None:
        await self.db.delete(trip)
        await self.db.flush()

    async def popular_destinations(self, limit: int = 10) -> list[dict]:
        """Destinations ranked by all-time saved-trip count."""
        stmt = (
            select(
                Trip.destination_city,
                Trip.destination_country,
                func.count(Trip.id).label("trip_count"),
            )
            .group_by(Trip.destination_city, Trip.destination_country)
            .order_by(func.count(Trip.id).desc())
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        return [
            {"city": row.destination_city, "country": row.destination_country, "trip_count": row.trip_count}
            for row in result.all()
        ]

    async def trending_destinations(self, limit: int = 10, days: int = 30) -> list[dict]:
        """Destinations ranked by saved-trip count within a recent window."""
        since = datetime.now(timezone.utc) - timedelta(days=days)
        stmt = (
            select(
                Trip.destination_city,
                Trip.destination_country,
                func.count(Trip.id).label("trip_count"),
            )
            .where(Trip.created_at >= since)
            .group_by(Trip.destination_city, Trip.destination_country)
            .order_by(func.count(Trip.id).desc())
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        return [
            {"city": row.destination_city, "country": row.destination_country, "trip_count": row.trip_count}
            for row in result.all()
        ]

    async def destinations_for_country(self, country: str, limit: int = 20) -> list[dict]:
        stmt = (
            select(
                Trip.destination_city,
                func.count(Trip.id).label("trip_count"),
                func.avg(Trip.budget).label("avg_budget"),
            )
            .where(func.lower(Trip.destination_country) == country.lower())
            .group_by(Trip.destination_city)
            .order_by(func.count(Trip.id).desc())
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        return [
            {
                "city": row.destination_city,
                "trip_count": row.trip_count,
                "avg_budget": round(float(row.avg_budget), 2) if row.avg_budget is not None else None,
            }
            for row in result.all()
        ]
