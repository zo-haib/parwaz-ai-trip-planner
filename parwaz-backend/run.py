"""Windows-safe entrypoint for running the app locally.

On Windows, asyncio defaults to ProactorEventLoop, which psycopg3's async
driver cannot use — it requires SelectorEventLoop. The policy must be set
before uvicorn creates its event loop.

Usage:
    python run.py
"""

from __future__ import annotations

import asyncio
import sys

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

import uvicorn  # noqa: E402

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
