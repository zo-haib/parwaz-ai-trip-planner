"""Favorites endpoints."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, DbSession
from app.core.response import success_response
from app.models.favorite import FavoriteType
from app.models.user import User
from app.schemas.favorite import FavoriteCreate, FavoriteRead
from app.services.favorite_service import FavoriteService

router = APIRouter(prefix="/favorites", tags=["Favorites"])


@router.get("", summary="List the current user's favorites, optionally filtered by type")
async def list_favorites(
    favorite_type: FavoriteType | None = Query(None),
    db: AsyncSession = DbSession,
    user: User = CurrentUser,
):
    favorites = await FavoriteService(db).list_favorites(user.id, favorite_type)
    return success_response(data=[FavoriteRead.model_validate(f) for f in favorites])


@router.post("", summary="Save a hotel, restaurant, attraction, or trip as a favorite", status_code=201)
async def add_favorite(payload: FavoriteCreate, db: AsyncSession = DbSession, user: User = CurrentUser):
    favorite = await FavoriteService(db).add_favorite(user.id, payload)
    return success_response(
        data=FavoriteRead.model_validate(favorite), message="Added to favorites", status_code=201
    )


@router.delete("/{favorite_id}", summary="Remove a favorite")
async def delete_favorite(favorite_id: uuid.UUID, db: AsyncSession = DbSession, user: User = CurrentUser):
    await FavoriteService(db).delete_favorite(user.id, favorite_id)
    return success_response(message="Removed from favorites")
