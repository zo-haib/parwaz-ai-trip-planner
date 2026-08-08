"""Schemas for the /favorites endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.favorite import FavoriteType


class FavoriteCreate(BaseModel):
    favorite_type: FavoriteType
    name: str = Field(..., min_length=1, max_length=255)
    city: Optional[str] = Field(None, max_length=100)
    country: Optional[str] = Field(None, max_length=100)
    notes: Optional[str] = Field(None, max_length=2000)
    trip_id: Optional[uuid.UUID] = Field(None, description="Required when favorite_type is 'trip'")
    data: Optional[dict] = Field(None, description="Arbitrary extra details (e.g. price range, rating)")


class FavoriteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    favorite_type: FavoriteType
    name: str
    city: Optional[str] = None
    country: Optional[str] = None
    notes: Optional[str] = None
    trip_id: Optional[uuid.UUID] = None
    data: Optional[dict] = None
    created_at: datetime
