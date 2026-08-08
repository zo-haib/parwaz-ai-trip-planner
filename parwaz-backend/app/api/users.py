"""Current-user profile endpoints."""

from __future__ import annotations

from fastapi import APIRouter
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, DbSession
from app.core.response import success_response
from app.models.user import User
from app.schemas.user import UserRead, UserUpdate
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", summary="Get the current user's profile")
async def get_me(user: User = CurrentUser):
    return success_response(data=UserRead.model_validate(user))


@router.patch("/me", summary="Update the current user's profile")
async def update_me(payload: UserUpdate, db: AsyncSession = DbSession, user: User = CurrentUser):
    updated = await UserService(db).update_profile(user, payload)
    return success_response(data=UserRead.model_validate(updated), message="Profile updated successfully")
