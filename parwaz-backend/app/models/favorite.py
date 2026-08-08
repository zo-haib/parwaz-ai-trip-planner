"""Favorite model — a user's saved hotel, restaurant, attraction, or trip."""

from __future__ import annotations

import enum
import uuid
from typing import TYPE_CHECKING, Optional

from sqlalchemy import JSON, Enum as SAEnum, ForeignKey, String, Text, Uuid
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, UUIDPKMixin

if TYPE_CHECKING:
    from app.models.trip import Trip
    from app.models.user import User

_JsonType = JSON().with_variant(JSONB(), "postgresql")


class FavoriteType(str, enum.Enum):
    HOTEL = "hotel"
    RESTAURANT = "restaurant"
    ATTRACTION = "attraction"
    TRIP = "trip"


class Favorite(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "favorites"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    favorite_type: Mapped[FavoriteType] = mapped_column(
    SAEnum(
        FavoriteType,
        name="favorite_type",
        values_callable=lambda enum_cls: [e.value for e in enum_cls],
    ),
    nullable=False,
)

    # For TRIP favorites, this points at a saved Trip. For hotel/restaurant/
    # attraction favorites (which aren't standalone DB entities), the
    # details are captured directly in `name` + `data`.
    trip_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("trips.id", ondelete="CASCADE"), nullable=True
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    city: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    data: Mapped[Optional[dict]] = mapped_column(_JsonType, nullable=True)

    user: Mapped["User"] = relationship(back_populates="favorites")
    trip: Mapped[Optional["Trip"]] = relationship(back_populates="favorites")
