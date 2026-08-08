"""Business logic for user profile management."""

from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserUpdate


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.users = UserRepository(db)

    async def update_profile(self, user: User, payload: UserUpdate) -> User:
        updated = await self.users.update(user, **payload.model_dump(exclude_unset=True))
        await self.db.commit()
        return updated
