"""Course CRUD tests."""

import pytest

from config.settings import settings
from pages.courses_page import CoursesPage
from utilities.data_factory import course_payload


@pytest.mark.regression
@pytest.mark.courses
def test_courses_page_loads(authenticated_admin, base_url):
    page = CoursesPage(authenticated_admin, base_url, settings.default_timeout)
    page.open_courses()
    assert page.is_visible(page.TABLE)


@pytest.mark.regression
@pytest.mark.positive
@pytest.mark.courses
@pytest.mark.mutating
def test_add_search_and_delete_course(authenticated_admin, base_url, require_mutation_environment):
    page = CoursesPage(authenticated_admin, base_url, settings.default_timeout)
    values = course_payload()
    page.open_courses()
    page.create_course(values)
    assert "course" in page.wait_for_toast("course").lower()
    page.search(values["course_id"])
    assert page.is_visible(page.row_for(values["course_id"]))
    page.edit_course_name(values["course_id"], "Selenium QA Foundations Updated")
    assert "updated" in page.wait_for_toast("updated").lower()
    page.delete_course(values["course_id"])
