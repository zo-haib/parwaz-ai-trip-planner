"""Authentication endpoints: register, login, refresh, logout, password management."""

from __future__ import annotations

from fastapi import APIRouter, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, DbSession
from app.core.config import settings
from app.core.response import success_response
from app.middleware.rate_limit import limiter
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
)
from app.schemas.user import UserRead
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", summary="Create a new user account", status_code=201)
@limiter.limit(settings.RATE_LIMIT_AUTH)
async def register(request: Request, payload: RegisterRequest, db: AsyncSession = DbSession):
    user = await AuthService(db).register(payload)
    return success_response(
        data=UserRead.model_validate(user), message="Account created successfully", status_code=201
    )


@router.post("/login", summary="Log in and receive an access/refresh token pair")
@limiter.limit(settings.RATE_LIMIT_AUTH)
async def login(request: Request, payload: LoginRequest, db: AsyncSession = DbSession):
    user, tokens = await AuthService(db).login(payload.email, payload.password)
    return success_response(
        data={"user": UserRead.model_validate(user), "tokens": tokens},
        message="Login successful",
    )


@router.post("/refresh", summary="Exchange a valid refresh token for a new token pair")
@limiter.limit(settings.RATE_LIMIT_AUTH)
async def refresh(request: Request, payload: RefreshRequest, db: AsyncSession = DbSession):
    tokens = await AuthService(db).refresh(payload.refresh_token)
    return success_response(data=tokens, message="Token refreshed")


@router.post("/logout", summary="Revoke a refresh token")
async def logout(payload: LogoutRequest, db: AsyncSession = DbSession):
    await AuthService(db).logout(payload.refresh_token)
    return success_response(message="Logged out successfully")


@router.post("/change-password", summary="Change the current user's password")
async def change_password(payload: ChangePasswordRequest, db: AsyncSession = DbSession, user: User = CurrentUser):
    await AuthService(db).change_password(user, payload.current_password, payload.new_password)
    return success_response(message="Password changed successfully")


@router.post("/forgot-password", summary="Request a password reset (placeholder — email delivery not yet wired up)")
@limiter.limit(settings.RATE_LIMIT_AUTH)
async def forgot_password(request: Request, payload: ForgotPasswordRequest, db: AsyncSession = DbSession):
    await AuthService(db).forgot_password(payload.email)
    return success_response(
        message="If an account with that email exists, password reset instructions have been sent."
    )


@router.post("/reset-password", summary="Reset password using a reset token (placeholder)")
async def reset_password(payload: ResetPasswordRequest, db: AsyncSession = DbSession):
    await AuthService(db).reset_password(payload.reset_token, payload.new_password)
    return success_response(message="Password reset successfully")
