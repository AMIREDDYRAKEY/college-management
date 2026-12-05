"""Fee Management page object."""

from selenium.webdriver.common.by import By

from pages.base_page import BasePage


class FeesPage(BasePage):
    TABLE = (By.CSS_SELECTOR, "[data-testid='fees-page']")
    ADD_BUTTON = (By.ID, "fee-add-btn")
    SEARCH = (By.ID, "fee-search")
    STATUS_FILTER = (By.ID, "fee-status-filter")
    FORM = (By.ID, "fee-form")
    STUDENT = (By.ID, "fee-student")
    TITLE = (By.ID, "fee-title")
    TOTAL_AMOUNT = (By.ID, "fee-total-amount")
    DUE_DATE = (By.ID, "fee-due-date")
    SAVE = (By.ID, "fee-save-btn")

    def open_fees(self) -> None:
        self.open("/fees")
        self.visible(self.TABLE)

    def create_fee(self, student_id: str, title: str, amount: str, due_date: str) -> None:
        self.click(self.ADD_BUTTON)
        self.visible(self.FORM)
        self.select_by_value(self.STUDENT, student_id)
        self.fill(self.TITLE, title)
        self.fill(self.TOTAL_AMOUNT, amount)
        self.fill(self.DUE_DATE, due_date)
        self.click(self.SAVE)

    def search(self, text: str) -> None:
        self.fill(self.SEARCH, text)

    def filter_status(self, status: str) -> None:
        self.select_by_value(self.STATUS_FILTER, status)

    def payment_button(self, fee_title: str):
        return (By.XPATH, f"//tr[.//*[normalize-space()='{fee_title}']]//button[@aria-label='Record payment']")

    def record_payment(self, fee_title: str, amount: str, method: str, note: str = "") -> None:
        self.click(self.payment_button(fee_title))
        self.fill((By.ID, "payment-amount"), amount)
        self.select_by_value((By.ID, "payment-method"), method)
        self.fill((By.ID, "payment-note"), note)
        self.click((By.ID, "fee-payment-submit"))
