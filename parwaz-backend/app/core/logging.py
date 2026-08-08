"""Structured logging configuration using Rich for readable console output."""

from __future__ import annotations

import logging

from rich.logging import RichHandler

from app.core.config import settings

_CONFIGURED = False


def setup_logging() -> None:
    """Configure root logging once, at application startup."""
    global _CONFIGURED
    if _CONFIGURED:
        return

    logging.basicConfig(
        level=settings.LOG_LEVEL.upper(),
        format="%(message)s",
        datefmt="[%X]",
        handlers=[RichHandler(rich_tracebacks=True, show_path=settings.DEBUG)],
    )

    # Quiet down noisy third-party loggers unless we're debugging.
    if settings.LOG_LEVEL.upper() != "DEBUG":
        for noisy in ("httpx", "sqlalchemy.engine", "uvicorn.access"):
            logging.getLogger(noisy).setLevel(logging.WARNING)

    _CONFIGURED = True


def get_logger(name: str) -> logging.Logger:
    setup_logging()
    return logging.getLogger(name)
