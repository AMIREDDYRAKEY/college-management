"""Generate disposable, non-production data for mutation tests."""

from __future__ import annotations

from datetime import datetime


def unique_suffix() -> str:
    return datetime.now().strftime("%Y%m%d%H%M%S%f")


def student_payload() -> dict[str, str]:
    suffix = unique_suffix()
    return {
        "student_id": f"STUQA{suffix[-10:]}",
        "full_name": "Selenium QA Student",
        "email": f"selenium.student.{suffix}@example.test",
        "mobile": "9876543210",
        "department": "Computer Science",
        "course": "B.Tech Computer Science",
        "year": "1st Year",
        "gender": "Other",
        "dob": "2004-05-14",
    }


def course_payload() -> dict[str, str]:
    suffix = unique_suffix()
    return {
        "course_id": f"QAT{suffix[-10:]}",
        "course_name": "Selenium QA Foundations",
        "department": "Computer Science",
        "duration": "6 Months",
        "credits": "12",
    }
