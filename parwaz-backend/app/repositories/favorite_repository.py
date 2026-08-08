"""Data-access layer for Favorite records."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.favorite import Favorite, FavoriteType


class FavoriteRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, **kwargs) -> Favorite:
        favorite = Favorite(**kwargs)
        self.db.add(favorite)
        await self.db.flush()
        await self.db.refresh(favorite)
        return favorite

    async def get_by_id(self, favorite_id: uuid.UUID) -> Favorite | None:
        return await self.db.get(Favorite, favorite_id)

    async def list_for_user(self, user_id: uuid.UUID, favorite_type: FavoriteType | None = None) -> list[Favorite]:
        stmt = select(Favorite).where(Favorite.user_id == user_id)
        if favorite_type:
            stmt = stmt.where(Favorite.favorite_type == favorite_type)
        stmt = stmt.order_by(Favorite.created_at.desc())
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def delete(self, favorite: Favorite) -> None:
        await self.db.delete(favorite)
        await self.db.flush()
