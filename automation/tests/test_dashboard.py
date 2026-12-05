"""Dashboard and navigation tests."""

import pytest
from selenium.webdriver.common.by import By

from config.settings import settings
from pages.dashboard_page import DashboardPage


@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.dashboard
def test_dashboard_cards_display_data(authenticated_admin, base_url):
    page = DashboardPage(authenticated_admin, base_url, settings.default_timeout)
    page.open_dashboard()
    assert page.all_summary_cards_visible()
    assert page.text(page.STUDENT_CARD)


@pytest.mark.regression
@pytest.mark.dashboard
def test_dashboard_navigation_links_are_available(authenticated_admin, base_url):
    page = DashboardPage(authenticated_admin, base_url, settings.default_timeout)
    page.open_dashboard()
    students_link = authenticated_admin.find_element(By.CSS_SELECTOR, "a[href='/students']")
    courses_link = authenticated_admin.find_element(By.CSS_SELECTOR, "a[href='/courses']")
    assert students_link.is_displayed()
    assert courses_link.is_displayed()
