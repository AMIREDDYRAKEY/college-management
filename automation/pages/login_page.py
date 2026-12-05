"""Login page object."""

from selenium.webdriver.common.by import By

from pages.base_page import BasePage


class LoginPage(BasePage):
    IDENTIFIER = (By.ID, "login-identifier")
    PASSWORD = (By.ID, "login-password")
    SUBMIT = (By.ID, "login-submit")
    ERROR = (By.ID, "login-error")
    TOGGLE_PASSWORD = (By.ID, "toggle-password-visibility")
    REMEMBER_ME = (By.ID, "remember-me")

    def open_login(self) -> None:
        self.open("/login")
        self.visible(self.IDENTIFIER)

    def login(self, identifier: str, password: str, remember_me: bool = False) -> None:
        self.fill(self.IDENTIFIER, identifier)
        self.fill(self.PASSWORD, password)
        if remember_me and not self.driver.find_element(*self.REMEMBER_ME).is_selected():
            self.click(self.REMEMBER_ME)
        self.click(self.SUBMIT)

    def submit_empty_form(self) -> None:
        self.click(self.SUBMIT)

    def error_message(self) -> str:
        return self.text(self.ERROR)

    def toggle_password_visibility(self) -> str:
        self.click(self.TOGGLE_PASSWORD)
        return self.driver.find_element(*self.PASSWORD).get_attribute("type")
