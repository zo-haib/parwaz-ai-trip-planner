"""Business logic for trip CRUD."""

from __future__ import annotations

import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError
from app.models.trip import Trip
from app.repositories.trip_repository import TripRepository
from app.schemas.trip import TripCreate, TripUpdate


class TripService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.trips = TripRepository(db)

    async def create_trip(self, user_id: uuid.UUID, payload: TripCreate) -> Trip:
        trip = await self.trips.create(user_id=user_id, **payload.model_dump())
        await self.db.commit()
        return trip

    async def list_trips(self, user_id: uuid.UUID, page: int, page_size: int) -> tuple[list[Trip], int]:
        return await self.trips.list_for_user(user_id, page=page, page_size=page_size)

    async def get_trip(self, user_id: uuid.UUID, trip_id: uuid.UUID) -> Trip:
        trip = await self.trips.get_by_id(trip_id)
        if not trip:
            raise NotFoundError("Trip not found.", error_code="TRIP_NOT_FOUND")
        if trip.user_id != user_id:
            raise ForbiddenError("You do not have access to this trip.", error_code="TRIP_ACCESS_DENIED")
        return trip

    async def update_trip(self, user_id: uuid.UUID, trip_id: uuid.UUID, payload: TripUpdate) -> Trip:
        trip = await self.get_trip(user_id, trip_id)
        updated = await self.trips.update(trip, **payload.model_dump(exclude_unset=True))
        await self.db.commit()
        return updated

    async def delete_trip(self, user_id: uuid.UUID, trip_id: uuid.UUID) -> None:
        trip = await self.get_trip(user_id, trip_id)
        await self.trips.delete(trip)
        await self.db.commit()
