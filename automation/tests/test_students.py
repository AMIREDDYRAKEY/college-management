"""Student CRUD and validation tests."""

import pytest
from selenium.webdriver.common.by import By

from config.settings import settings
from pages.students_page import StudentsPage
from utilities.data_factory import student_payload


@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.students
def test_students_page_loads(authenticated_admin, base_url):
    page = StudentsPage(authenticated_admin, base_url, settings.default_timeout)
    page.open_students()
    assert page.is_visible(page.TABLE)


@pytest.mark.regression
@pytest.mark.positive
@pytest.mark.students
@pytest.mark.mutating
def test_add_search_and_delete_student(authenticated_admin, base_url, require_mutation_environment):
    page = StudentsPage(authenticated_admin, base_url, settings.default_timeout)
    values = student_payload()
    page.open_students()
    page.create_student(values)
    assert "student" in page.wait_for_toast("student").lower()
    page.search(values["student_id"])
    assert page.is_visible(page.row_for(values["student_id"]))
    page.edit_student_mobile(values["student_id"], "9123456789")
    assert "updated" in page.wait_for_toast("updated").lower()
    page.delete_student(values["student_id"])
    assert "deleted" in page.wait_for_toast("deleted").lower()


@pytest.mark.regression
@pytest.mark.negative
@pytest.mark.students
def test_student_form_rejects_invalid_email(authenticated_admin, base_url):
    page = StudentsPage(authenticated_admin, base_url, settings.default_timeout)
    page.open_students()
    page.open_add_form()
    page.fill(page.STUDENT_ID, "STUQAEMAIL")
    page.fill(page.FULL_NAME, "Invalid Email")
    page.fill(page.EMAIL, "not-an-email")
    page.fill(page.MOBILE, "9876543210")
    page.select_by_value(page.DEPARTMENT, "Computer Science")
    page.select_by_value(page.COURSE, "B.Tech Computer Science")
    page.select_by_value(page.YEAR, "1st Year")
    page.select_by_value(page.GENDER, "Other")
    page.fill(page.DOB, "2004-05-14")
    page.click(page.SAVE)
    assert page.is_visible((By.ID, "student-email-error"))
