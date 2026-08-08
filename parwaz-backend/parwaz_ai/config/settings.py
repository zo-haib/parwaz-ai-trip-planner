"""
Central configuration for Parwaz AI.

Loads environment variables from a .env file and exposes a single
`settings` object used throughout the application.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

SUPPORTED_COUNTRIES: list[str] = [
    "France",
    "Italy",
    "Japan",
    "Thailand",
    "United Arab Emirates",
    "Turkey",
    "Malaysia",
    "Singapore",
    "United Kingdom",
    "United States",
]

INTEREST_OPTIONS: list[str] = [
    "Adventure",
    "Nature",
    "Hiking",
    "Beaches",
    "Shopping",
    "Luxury",
    "Food",
    "History",
    "Museums",
    "Nightlife",
    "Photography",
    "Wildlife",
    "Theme Parks",
    "Religious Sites",
]


@dataclass
class Settings:
    app_name: str = "Parwaz AI"
    google_api_key: str = field(default_factory=lambda: os.getenv("GOOGLE_API_KEY", ""))
    gemini_model: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL", "gemini-2.0-flash"))
    log_level: str = field(default_factory=lambda: os.getenv("LOG_LEVEL", "INFO"))
    db_path: str = field(default_factory=lambda: os.getenv("DB_PATH", str(BASE_DIR / "data" / "parwaz_trips.db")))
    temperature: float = 0.5

    def validate(self) -> None:
        if not self.google_api_key or self.google_api_key == "YOUR_KEY":
            raise ValueError(
                "GOOGLE_API_KEY is not set. Copy .env.example to .env and add your Gemini API key."
            )


settings = Settings()
