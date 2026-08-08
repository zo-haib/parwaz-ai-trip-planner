"""Parwaz AI backend — FastAPI application entrypoint.

Run with:
    uvicorn app.main:app --reload
"""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.api import auth, favorites, health, planner, recommendations, trips, users
from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import get_logger, setup_logging
from app.middleware.rate_limit import limiter
from app.middleware.request_logging import RequestLoggingMiddleware

setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting %s (%s environment)", settings.APP_NAME, settings.APP_ENV)
    yield
    logger.info("Shutting down %s", settings.APP_NAME)


app = FastAPI(
    title="Parwaz AI — Agentic AI Trip Planner API",
    description=(
        "Production backend for Parwaz AI. Serves as the API layer over the "
        "existing LangChain + Google Gemini trip-planning agent: authentication, "
        "trip history, favorites, and AI-powered itinerary generation."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# --- Rate limiting ---
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Request logging ---
app.add_middleware(RequestLoggingMiddleware)

# --- Centralized error handling (consistent {success, message, ...} envelope) ---
register_exception_handlers(app)

# --- Routers ---
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(trips.router)
app.include_router(planner.router)
app.include_router(favorites.router)
app.include_router(recommendations.router)


@app.get("/", tags=["Health"], summary="Root — basic API info")
async def root():
    return {
        "name": settings.APP_NAME,
        "status": "running",
        "docs": "/docs",
    }
