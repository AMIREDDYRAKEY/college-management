"""Shared base class for class-based tests that need page factories."""

from __future__ import annotations

from config.settings import settings
from pages.dashboard_page import DashboardPage
from pages.login_page import LoginPage


class BaseTest:
    """Provides intentionally small shared helpers; fixtures own browser lifecycle."""

    def login_as_admin(self, driver, base_url: str) -> DashboardPage:
        if not settings.admin_identifier or not settings.admin_password:
            raise RuntimeError("Admin test credentials are required for this action.")
        login = LoginPage(driver, base_url, settings.default_timeout)
        login.open_login()
        login.login(settings.admin_identifier, settings.admin_password)
        dashboard = DashboardPage(driver, base_url, settings.default_timeout)
        dashboard.visible(dashboard.STUDENT_CARD)
        return dashboard
