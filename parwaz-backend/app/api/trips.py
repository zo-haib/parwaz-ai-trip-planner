"""Trip CRUD endpoints."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, DbSession
from app.core.response import success_response
from app.models.user import User
from app.schemas.trip import TripCreate, TripRead, TripSummary, TripUpdate
from app.services.trip_service import TripService
from app.utils.pagination import pagination_meta

router = APIRouter(prefix="/trips", tags=["Trips"])


@router.get("", summary="List the current user's saved trips (paginated)")
async def list_trips(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = DbSession,
    user: User = CurrentUser,
):
    trips, total = await TripService(db).list_trips(user.id, page, page_size)
    return success_response(
        data={
            "items": [TripSummary.model_validate(t) for t in trips],
            "meta": pagination_meta(total, page, page_size),
        }
    )


@router.post("", summary="Create a trip manually", status_code=201)
async def create_trip(payload: TripCreate, db: AsyncSession = DbSession, user: User = CurrentUser):
    trip = await TripService(db).create_trip(user.id, payload)
    return success_response(data=TripRead.model_validate(trip), message="Trip created successfully", status_code=201)


@router.get("/{trip_id}", summary="Get a single trip by id")
async def get_trip(trip_id: uuid.UUID, db: AsyncSession = DbSession, user: User = CurrentUser):
    trip = await TripService(db).get_trip(user.id, trip_id)
    return success_response(data=TripRead.model_validate(trip))


@router.patch("/{trip_id}", summary="Update a trip")
async def update_trip(
    trip_id: uuid.UUID, payload: TripUpdate, db: AsyncSession = DbSession, user: User = CurrentUser
):
    trip = await TripService(db).update_trip(user.id, trip_id, payload)
    return success_response(data=TripRead.model_validate(trip), message="Trip updated successfully")


@router.delete("/{trip_id}", summary="Delete a trip", status_code=200)
async def delete_trip(trip_id: uuid.UUID, db: AsyncSession = DbSession, user: User = CurrentUser):
    await TripService(db).delete_trip(user.id, trip_id)
    return success_response(message="Trip deleted successfully")
