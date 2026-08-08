"""General-purpose helpers that don't belong to a specific domain service."""

from __future__ import annotations

import math


def pagination_meta(total: int, page: int, page_size: int) -> dict:
    """Build the pagination metadata block used across list endpoints."""
    return {
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": math.ceil(total / page_size) if total else 0,
    }
