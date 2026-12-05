"""Pytest fixtures, browser setup, logging, and failure evidence."""

from __future__ import annotations

import base64
import sys
from datetime import datetime
from pathlib import Path

import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

AUTOMATION_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(AUTOMATION_ROOT))

from config.settings import settings
from pages.login_page import LoginPage
from utilities.logger import get_logger


REPORTS_DIR = AUTOMATION_ROOT / "reports"
SCREENSHOTS_DIR = AUTOMATION_ROOT / "screenshots"
LOGS_DIR = AUTOMATION_ROOT / "logs"
logger = get_logger("college_management_automation", LOGS_DIR)


def pytest_addoption(parser: pytest.Parser) -> None:
    group = parser.getgroup("college-management")
    group.addoption("--base-url", action="store", default=settings.base_url, help="Frontend URL")
    group.addoption("--headed", action="store_true", default=False, help="Show Chrome during test execution")
    group.addoption(
        "--run-mutations",
        action="store_true",
        default=False,
        help="Permit create/update/delete tests against a dedicated test environment only",
    )


def pytest_configure(config: pytest.Config) -> None:
    for path in (REPORTS_DIR, SCREENSHOTS_DIR, LOGS_DIR):
        path.mkdir(parents=True, exist_ok=True)
    config.addinivalue_line("markers", "mutating: changes dedicated test data")


@pytest.fixture(scope="session")
def base_url(request: pytest.FixtureRequest) -> str:
    return str(request.config.getoption("--base-url")).rstrip("/")


@pytest.fixture(scope="session")
def allow_mutations(request: pytest.FixtureRequest) -> bool:
    return bool(request.config.getoption("--run-mutations") or settings.run_mutation_tests)


@pytest.fixture()
def driver(request: pytest.FixtureRequest):
    options = Options()
    if settings.chrome_binary:
        options.binary_location = settings.chrome_binary
    if settings.headless and not request.config.getoption("--headed"):
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,1000")
    options.add_argument("--disable-notifications")
    options.add_argument("--no-first-run")
    options.add_argument("--disable-dev-shm-usage")
    browser = webdriver.Chrome(options=options)
    browser.implicitly_wait(0)
    logger.info("Chrome started for %s", request.node.nodeid)
    yield browser
    browser.quit()
    logger.info("Chrome closed for %s", request.node.nodeid)


@pytest.fixture()
def login_page(driver, base_url) -> LoginPage:
    return LoginPage(driver, base_url, settings.default_timeout)


@pytest.fixture()
def authenticated_admin(login_page: LoginPage, request: pytest.FixtureRequest):
    if not settings.admin_identifier or not settings.admin_password:
        pytest.skip("Set TEST_ADMIN_IDENTIFIER and TEST_ADMIN_PASSWORD in automation/.env")
    login_page.open_login()
    login_page.login(settings.admin_identifier, settings.admin_password)
    login_page.wait.until(lambda current_driver: "/dashboard" in current_driver.current_url)
    return login_page.driver


@pytest.fixture()
def require_mutation_environment(allow_mutations: bool) -> None:
    if not allow_mutations:
        pytest.skip("Mutation test skipped. Use --run-mutations only with a dedicated test database.")


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item: pytest.Item, call):
    outcome = yield
    report = outcome.get_result()
    if report.when != "call" or not report.failed:
        return

    browser = item.funcargs.get("driver")
    if browser is None:
        return

    filename = f"{item.name}_{datetime.now():%Y%m%d_%H%M%S}.png"
    destination = SCREENSHOTS_DIR / filename
    try:
        browser.save_screenshot(str(destination))
        logger.error("Failure screenshot saved to %s", destination)
        pytest_html = item.config.pluginmanager.getplugin("html")
        if pytest_html:
            encoded = base64.b64encode(destination.read_bytes()).decode("ascii")
            extras = getattr(report, "extras", [])
            extras.append(pytest_html.extras.image(encoded, mime_type="image/png", extension="png"))
            report.extras = extras
    except Exception as exc:  # evidence capture must not hide the original failure
        logger.exception("Could not capture failure screenshot: %s", exc)
