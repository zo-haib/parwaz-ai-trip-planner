"""Shared FastAPI dependencies: DB session and current-user resolution."""

from __future__ import annotations

import uuid

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.exceptions import UnauthorizedError
from app.core.security import TokenType, decode_token
from app.models.user import User
from app.repositories.user_repository import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    if credentials is None:
        raise UnauthorizedError("Authentication required.", error_code="MISSING_TOKEN")

    try:
        payload = decode_token(credentials.credentials)
    except JWTError:
        raise UnauthorizedError("Invalid or expired access token.", error_code="INVALID_ACCESS_TOKEN")

    if payload.get("type") != TokenType.ACCESS.value:
        raise UnauthorizedError("Invalid token type.", error_code="INVALID_ACCESS_TOKEN")

    try:
        user_id = uuid.UUID(payload["sub"])
    except (KeyError, ValueError):
        raise UnauthorizedError("Invalid access token.", error_code="INVALID_ACCESS_TOKEN")

    user = await UserRepository(db).get_by_id(user_id)
    if not user or not user.is_active:
        raise UnauthorizedError("Account not found or inactive.", error_code="ACCOUNT_INACTIVE")

    return user


CurrentUser = Depends(get_current_user)
DbSession = Depends(get_db)
