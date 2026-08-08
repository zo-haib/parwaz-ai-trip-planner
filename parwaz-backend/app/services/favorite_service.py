"""Business logic for favorites."""

from __future__ import annotations

import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError, ValidationAppError
from app.models.favorite import Favorite, FavoriteType
from app.repositories.favorite_repository import FavoriteRepository
from app.repositories.trip_repository import TripRepository
from app.schemas.favorite import FavoriteCreate


class FavoriteService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.favorites = FavoriteRepository(db)
        self.trips = TripRepository(db)

    async def add_favorite(self, user_id: uuid.UUID, payload: FavoriteCreate) -> Favorite:
        if payload.favorite_type == FavoriteType.TRIP:
            if not payload.trip_id:
                raise ValidationAppError("trip_id is required when favorite_type is 'trip'.")
            trip = await self.trips.get_by_id(payload.trip_id)
            if not trip or trip.user_id != user_id:
                raise NotFoundError("Trip not found.", error_code="TRIP_NOT_FOUND")

        favorite = await self.favorites.create(user_id=user_id, **payload.model_dump())
        await self.db.commit()
        return favorite

    async def list_favorites(self, user_id: uuid.UUID, favorite_type: FavoriteType | None) -> list[Favorite]:
        return await self.favorites.list_for_user(user_id, favorite_type)

    async def delete_favorite(self, user_id: uuid.UUID, favorite_id: uuid.UUID) -> None:
        favorite = await self.favorites.get_by_id(favorite_id)
        if not favorite:
            raise NotFoundError("Favorite not found.", error_code="FAVORITE_NOT_FOUND")
        if favorite.user_id != user_id:
            raise ForbiddenError("You do not have access to this favorite.", error_code="FAVORITE_ACCESS_DENIED")
        await self.favorites.delete(favorite)
        await self.db.commit()
