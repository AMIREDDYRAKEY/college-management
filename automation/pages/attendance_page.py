"""Attendance Management page object."""

from selenium.webdriver.common.by import By

from pages.base_page import BasePage


class AttendancePage(BasePage):
    STUDENT = (By.ID, "attendance-student")
    DATE = (By.ID, "attendance-date")
    STATUS = (By.ID, "attendance-status")
    SUBMIT = (By.ID, "attendance-submit")
    TABLE = (By.CSS_SELECTOR, "[data-testid='attendance-page']")
    MARK_BUTTON = (By.ID, "attendance-mark-btn")
    STUDENT_FILTER = (By.ID, "attendance-filter-student")
    DATE_FILTER = (By.ID, "attendance-filter-date")

    def open_attendance(self) -> None:
        self.open("/attendance")
        self.visible(self.TABLE)

    def mark(self, student_id: str, date: str, status: str) -> None:
        self.click(self.MARK_BUTTON)
        self.select_by_value(self.STUDENT, student_id)
        self.fill(self.DATE, date)
        self.select_by_value(self.STATUS, status)
        self.click(self.SUBMIT)

    def filter_by_student(self, student_id: str) -> None:
        self.select_by_value(self.STUDENT_FILTER, student_id)

    def filter_by_date(self, date: str) -> None:
        self.fill(self.DATE_FILTER, date)
