"""Dashboard page object."""

from selenium.webdriver.common.by import By

from pages.base_page import BasePage


class DashboardPage(BasePage):
    STUDENT_CARD = (By.CSS_SELECTOR, "[data-testid='kpi-total-students']")
    FACULTY_CARD = (By.CSS_SELECTOR, "[data-testid='kpi-total-faculty']")
    COURSE_CARD = (By.CSS_SELECTOR, "[data-testid='kpi-total-courses']")
    ATTENDANCE_CARD = (By.CSS_SELECTOR, "[data-testid='kpi-attendance-rate']")
    FEE_SUMMARY = (By.CSS_SELECTOR, "[data-testid='kpi-fee-collection']")
    RECENT_ACTIVITY = (By.CSS_SELECTOR, "[data-testid='recent-activities']")

    def open_dashboard(self) -> None:
        self.open("/dashboard")
        self.visible(self.STUDENT_CARD)

    def all_summary_cards_visible(self) -> bool:
        return all(self.is_visible(locator) for locator in [
            self.STUDENT_CARD,
            self.FACULTY_CARD,
            self.COURSE_CARD,
            self.ATTENDANCE_CARD,
            self.FEE_SUMMARY,
            self.RECENT_ACTIVITY,
        ])
