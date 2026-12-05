"""Base Page Object with explicit waits and safe common actions."""

from __future__ import annotations

from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.remote.webdriver import WebDriver
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


class BasePage:
    def __init__(self, driver: WebDriver, base_url: str, timeout: int = 12) -> None:
        self.driver = driver
        self.base_url = base_url.rstrip("/")
        self.wait = WebDriverWait(driver, timeout)

    def open(self, path: str) -> None:
        self.driver.get(f"{self.base_url}{path}")

    def visible(self, locator: tuple[str, str]):
        return self.wait.until(EC.visibility_of_element_located(locator))

    def clickable(self, locator: tuple[str, str]):
        return self.wait.until(EC.element_to_be_clickable(locator))

    def click(self, locator: tuple[str, str]) -> None:
        self.clickable(locator).click()

    def fill(self, locator: tuple[str, str], value: str) -> None:
        element = self.visible(locator)
        element.clear()
        element.send_keys(value)

    def text(self, locator: tuple[str, str]) -> str:
        return self.visible(locator).text.strip()

    def is_visible(self, locator: tuple[str, str], timeout: int = 2) -> bool:
        try:
            WebDriverWait(self.driver, timeout).until(EC.visibility_of_element_located(locator))
            return True
        except TimeoutException:
            return False

    def select_by_value(self, locator: tuple[str, str], value: str) -> None:
        from selenium.webdriver.support.ui import Select

        Select(self.visible(locator)).select_by_value(value)

    def wait_for_toast(self, expected_fragment: str | None = None) -> str:
        locator = (By.CSS_SELECTOR, "[data-testid^='toast-']")
        if expected_fragment:
            lowered = expected_fragment.lower()
            return self.wait.until(
                lambda current_driver: (
                    text if lowered in (text := current_driver.find_element(*locator).text).lower() else False
                )
            )
        return self.text(locator)

    def current_path(self) -> str:
        return self.driver.current_url
