"""Trip model — a saved/generated itinerary belonging to a user."""

from __future__ import annotations

import uuid
from datetime import date
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import JSON, Date, Float, ForeignKey, Integer, String, Text, Uuid
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import TimestampMixin, UUIDPKMixin

if TYPE_CHECKING:
    from app.models.favorite import Favorite
    from app.models.user import User

# Portable column types: native ARRAY/JSONB on PostgreSQL in production,
# plain JSON on SQLite for the test suite. Same Python-side behavior
# (list / dict) either way.
_StringListType = JSON().with_variant(ARRAY(String), "postgresql")
_JsonType = JSON().with_variant(JSONB(), "postgresql")


class Trip(UUIDPKMixin, TimestampMixin, Base):
    __tablename__ = "trips"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )

    destination_country: Mapped[str] = mapped_column(String(100), nullable=False)
    destination_city: Mapped[str] = mapped_column(String(100), nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    travelers: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    budget: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String(10), default="USD", nullable=False)
    interests: Mapped[List[str]] = mapped_column(_StringListType, default=list, nullable=False)
    travel_style: Mapped[str] = mapped_column(String(50), nullable=False)
    hotel_preference: Mapped[str] = mapped_column(String(50), nullable=False)
    transportation_preference: Mapped[str] = mapped_column(String(100), nullable=False)

    itinerary_markdown: Mapped[str] = mapped_column(Text, nullable=False)
    itinerary_json: Mapped[Optional[dict]] = mapped_column(_JsonType, nullable=True)
    estimated_cost: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    user: Mapped["User"] = relationship(back_populates="trips")
    favorites: Mapped[List["Favorite"]] = relationship(back_populates="trip", cascade="all, delete-orphan")

    @property
    def duration_days(self) -> int:
        return (self.end_date - self.start_date).days + 1
