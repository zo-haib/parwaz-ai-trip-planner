"""Business logic for destination recommendations.

Rankings are derived from real saved-trip data (popularity = how many users
generated/saved a trip there). When the platform is too new to have any
saved trips yet, we fall back to the AI engine's curated list of
highest-quality-coverage countries rather than fabricating numbers.
"""

from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.trip_repository import TripRepository
from parwaz_ai.config.settings import SUPPORTED_COUNTRIES


class RecommendationService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.trips = TripRepository(db)

    async def popular(self, limit: int = 10) -> list[dict]:
        results = await self.trips.popular_destinations(limit=limit)
        if results:
            return results
        return [{"city": None, "country": country, "trip_count": 0} for country in SUPPORTED_COUNTRIES[:limit]]

    async def trending(self, limit: int = 10, days: int = 30) -> list[dict]:
        results = await self.trips.trending_destinations(limit=limit, days=days)
        if results:
            return results
        return [{"city": None, "country": country, "trip_count": 0} for country in SUPPORTED_COUNTRIES[:limit]]

    async def by_country(self, country: str, limit: int = 20) -> list[dict]:
        return await self.trips.destinations_for_country(country, limit=limit)

    def supported_countries(self) -> list[str]:
        return list(SUPPORTED_COUNTRIES)
