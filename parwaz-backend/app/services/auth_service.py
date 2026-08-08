"""Business logic for authentication: register, login, token refresh,
logout, and password management."""

from __future__ import annotations

import uuid

from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, UnauthorizedError, ValidationAppError
from app.core.logging import get_logger
from app.core.security import (
    TokenType,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import RegisterRequest, TokenPair

logger = get_logger(__name__)


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.users = UserRepository(db)
        self.refresh_tokens = RefreshTokenRepository(db)

    async def register(self, payload: RegisterRequest) -> User:
        if await self.users.get_by_email(payload.email):
            raise ConflictError("An account with this email already exists.", error_code="EMAIL_TAKEN")
        if await self.users.get_by_username(payload.username):
            raise ConflictError("This username is already taken.", error_code="USERNAME_TAKEN")

        user = await self.users.create(
            first_name=payload.first_name,
            last_name=payload.last_name,
            username=payload.username,
            email=payload.email.lower(),
            hashed_password=hash_password(payload.password),
            country=payload.country,
            preferred_currency=payload.preferred_currency.upper(),
            language=payload.language,
        )
        await self.db.commit()
        logger.info("New user registered: %s (%s)", user.username, user.id)
        return user

    async def _issue_tokens(self, user: User) -> TokenPair:
        access_token = create_access_token(str(user.id))
        refresh_token, jti, expires_at = create_refresh_token(str(user.id))
        await self.refresh_tokens.create(user_id=user.id, jti=jti, expires_at=expires_at)
        await self.db.commit()
        return TokenPair(access_token=access_token, refresh_token=refresh_token)

    async def login(self, email: str, password: str) -> tuple[User, TokenPair]:
        user = await self.users.get_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            logger.info("Failed login attempt for %s", email)
            raise UnauthorizedError("Incorrect email or password.", error_code="INVALID_CREDENTIALS")
        if not user.is_active:
            raise UnauthorizedError("This account has been deactivated.", error_code="ACCOUNT_INACTIVE")

        tokens = await self._issue_tokens(user)
        logger.info("User logged in: %s (%s)", user.username, user.id)
        return user, tokens

    async def refresh(self, refresh_token: str) -> TokenPair:
        try:
            payload = decode_token(refresh_token)
        except JWTError:
            raise UnauthorizedError("Invalid or expired refresh token.", error_code="INVALID_REFRESH_TOKEN")

        if payload.get("type") != TokenType.REFRESH.value:
            raise UnauthorizedError("Invalid token type.", error_code="INVALID_REFRESH_TOKEN")

        jti = payload.get("jti")
        stored = await self.refresh_tokens.get_by_jti(jti) if jti else None
        if not stored or not self.refresh_tokens.is_valid(stored):
            raise UnauthorizedError("Refresh token has been revoked or expired.", error_code="INVALID_REFRESH_TOKEN")

        user = await self.users.get_by_id(uuid.UUID(payload["sub"]))
        if not user or not user.is_active:
            raise UnauthorizedError("Account no longer active.", error_code="ACCOUNT_INACTIVE")

        # Rotate: revoke the used refresh token and issue a fresh pair.
        await self.refresh_tokens.revoke(stored)
        tokens = await self._issue_tokens(user)
        return tokens

    async def logout(self, refresh_token: str) -> None:
        try:
            payload = decode_token(refresh_token)
        except JWTError:
            # Already invalid/expired — logout is idempotent from the caller's view.
            return
        jti = payload.get("jti")
        if not jti:
            return
        stored = await self.refresh_tokens.get_by_jti(jti)
        if stored:
            await self.refresh_tokens.revoke(stored)
            await self.db.commit()

    async def change_password(self, user: User, current_password: str, new_password: str) -> None:
        if not verify_password(current_password, user.hashed_password):
            raise ValidationAppError("Current password is incorrect.", error_code="INVALID_PASSWORD")
        user.hashed_password = hash_password(new_password)
        # Revoking all refresh tokens forces re-login on other devices after a
        # password change, which is the safer default.
        await self.refresh_tokens.revoke_all_for_user(user.id)
        await self.db.commit()

    async def forgot_password(self, email: str) -> None:
        """Placeholder: in production this would generate a reset token and
        email it to the user. Intentionally does not reveal whether the
        email exists, to avoid account enumeration."""
        user = await self.users.get_by_email(email)
        if user:
            logger.info("Password reset requested for %s (email delivery not yet implemented)", email)
        # Always behave the same regardless of whether the user exists.
        return

    async def reset_password(self, reset_token: str, new_password: str) -> None:
        """Placeholder: requires an email-delivery integration to generate
        and validate real reset tokens. Wired up for when that lands."""
        raise ValidationAppError(
            "Password reset via email is not yet enabled on this deployment.",
            error_code="RESET_NOT_IMPLEMENTED",
        )
