"""Consistent success/error JSON response envelope used across all endpoints."""

from __future__ import annotations

from typing import Any

from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse


def success_response(data: Any = None, message: str = "Success", status_code: int = 200) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": True,
            "message": message,
            "data": jsonable_encoder(data) if data is not None else {},
        },
    )


def error_response(
    message: str,
    status_code: int = 400,
    error_code: str | None = None,
    errors: list | None = None,
) -> JSONResponse:
    body: dict[str, Any] = {"success": False, "message": message}
    if error_code:
        body["error_code"] = error_code
    if errors is not None:
        body["errors"] = errors
    return JSONResponse(status_code=status_code, content=body)
