"""Authentication and protected-route tests."""

import pytest
from selenium.webdriver.common.by import By

from config.settings import settings
from pages.dashboard_page import DashboardPage


@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.positive
@pytest.mark.auth
def test_login_with_valid_credentials(login_page):
    if not settings.admin_identifier or not settings.admin_password:
        pytest.skip("Set Admin credentials in automation/.env")
    login_page.open_login()
    login_page.login(settings.admin_identifier, settings.admin_password, remember_me=True)
    DashboardPage(login_page.driver, login_page.base_url, settings.default_timeout).visible(
        DashboardPage.STUDENT_CARD
    )
    assert "/dashboard" in login_page.current_path()


@pytest.mark.regression
@pytest.mark.negative
@pytest.mark.auth
def test_login_with_invalid_password_shows_error(login_page):
    if not settings.admin_identifier:
        pytest.skip("Set TEST_ADMIN_IDENTIFIER in automation/.env")
    login_page.open_login()
    login_page.login(settings.admin_identifier, "not-the-test-password")
    assert login_page.is_visible(login_page.ERROR)
    assert login_page.error_message()


@pytest.mark.regression
@pytest.mark.negative
@pytest.mark.auth
def test_login_with_unknown_email_shows_error(login_page):
    login_page.open_login()
    login_page.login("unknown.qa.user@example.test", "ValidFormatPass1")
    assert login_page.is_visible(login_page.ERROR)
    assert login_page.error_message()


@pytest.mark.regression
@pytest.mark.negative
@pytest.mark.auth
def test_login_empty_fields_show_validation(login_page):
    login_page.open_login()
    login_page.submit_empty_form()
    assert login_page.is_visible((By.ID, "login-identifier-error"))
    assert login_page.is_visible((By.ID, "login-password-error"))


@pytest.mark.regression
@pytest.mark.auth
def test_password_visibility_toggle(login_page):
    login_page.open_login()
    login_page.fill(login_page.PASSWORD, "VisiblePass1")
    assert login_page.driver.find_element(*login_page.PASSWORD).get_attribute("type") == "password"
    assert login_page.toggle_password_visibility() == "text"
    assert login_page.toggle_password_visibility() == "password"


@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.negative
@pytest.mark.auth
def test_protected_dashboard_redirects_without_session(driver, base_url):
    driver.get(f"{base_url}/dashboard")
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.support.ui import WebDriverWait

    WebDriverWait(driver, settings.default_timeout).until(EC.visibility_of_element_located((By.ID, "login-submit")))
    assert "/login" in driver.current_url


@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.auth
def test_logout_ends_the_authenticated_session(authenticated_admin, base_url):
    authenticated_admin.find_element(By.ID, "logout-btn").click()
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.support.ui import WebDriverWait

    WebDriverWait(authenticated_admin, settings.default_timeout).until(
        EC.visibility_of_element_located((By.ID, "login-submit"))
    )
    assert "/login" in authenticated_admin.current_url
