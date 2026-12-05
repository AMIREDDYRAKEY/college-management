"""Environment-backed settings for the Selenium test suite."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


AUTOMATION_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(AUTOMATION_ROOT / ".env")


def as_bool(value: str | None, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


@dataclass(frozen=True)
class Settings:
    base_url: str = os.getenv("BASE_URL", "http://localhost:5173").rstrip("/")
    default_timeout: int = int(os.getenv("DEFAULT_TIMEOUT", "12"))
    headless: bool = as_bool(os.getenv("HEADLESS"), True)
    run_mutation_tests: bool = as_bool(os.getenv("RUN_MUTATION_TESTS"), False)
    chrome_binary: str = os.getenv("CHROME_BINARY", "")
    admin_identifier: str = os.getenv("TEST_ADMIN_IDENTIFIER", "")
    admin_password: str = os.getenv("TEST_ADMIN_PASSWORD", "")
    faculty_identifier: str = os.getenv("TEST_FACULTY_IDENTIFIER", "")
    faculty_password: str = os.getenv("TEST_FACULTY_PASSWORD", "")
    student_identifier: str = os.getenv("TEST_STUDENT_IDENTIFIER", "")
    student_password: str = os.getenv("TEST_STUDENT_PASSWORD", "")


settings = Settings()
