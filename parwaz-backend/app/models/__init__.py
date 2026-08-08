"""ORM models. Import all of them here so Alembic's autogenerate and
Base.metadata can discover every table."""

from app.models.favorite import Favorite, FavoriteType  # noqa: F401
from app.models.refresh_token import RefreshToken  # noqa: F401
from app.models.trip import Trip  # noqa: F401
from app.models.user import User  # noqa: F401

__all__ = ["User", "Trip", "Favorite", "FavoriteType", "RefreshToken"]
