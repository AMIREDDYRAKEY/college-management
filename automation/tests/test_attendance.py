"""Attendance tests."""

import pytest

from config.settings import settings
from pages.attendance_page import AttendancePage
from test_data.constants import SEED_STUDENT_ID, TEST_ATTENDANCE_DATE


@pytest.mark.regression
@pytest.mark.attendance
def test_attendance_page_loads(authenticated_admin, base_url):
    page = AttendancePage(authenticated_admin, base_url, settings.default_timeout)
    page.open_attendance()
    assert page.is_visible(page.TABLE)


@pytest.mark.regression
@pytest.mark.positive
@pytest.mark.attendance
@pytest.mark.mutating
def test_mark_and_filter_attendance(authenticated_admin, base_url, require_mutation_environment):
    page = AttendancePage(authenticated_admin, base_url, settings.default_timeout)
    page.open_attendance()
    page.mark(SEED_STUDENT_ID, TEST_ATTENDANCE_DATE, "Present")
    assert "attendance" in page.wait_for_toast("attendance").lower()
    page.filter_by_student(SEED_STUDENT_ID)
    page.filter_by_date(TEST_ATTENDANCE_DATE)
    assert page.is_visible(page.TABLE)
