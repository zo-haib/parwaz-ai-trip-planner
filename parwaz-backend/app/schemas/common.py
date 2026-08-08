"""Shared response schemas (used mainly for OpenAPI documentation — the
actual envelope is built at runtime by app.core.response)."""

from __future__ import annotations

from typing import Generic, List, Optional, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class SuccessResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Success"
    data: Optional[T] = None


class ErrorDetail(BaseModel):
    field: Optional[str] = None
    message: str


class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    error_code: Optional[str] = None
    errors: Optional[List[ErrorDetail]] = None


class PaginationMeta(BaseModel):
    page: int
    page_size: int
    total: int
    total_pages: int
