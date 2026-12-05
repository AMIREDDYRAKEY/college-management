"""Fee record and simulated-payment tests."""

import pytest

from config.settings import settings
from pages.fees_page import FeesPage
from test_data.constants import SEED_STUDENT_ID, SIMULATED_UPI
from utilities.data_factory import unique_suffix


@pytest.mark.smoke
@pytest.mark.regression
@pytest.mark.fees
def test_fee_page_loads(authenticated_admin, base_url):
    page = FeesPage(authenticated_admin, base_url, settings.default_timeout)
    page.open_fees()
    assert page.is_visible(page.TABLE)


@pytest.mark.regression
@pytest.mark.positive
@pytest.mark.fees
@pytest.mark.mutating
def test_create_fee_and_record_simulated_payment(authenticated_admin, base_url, require_mutation_environment):
    page = FeesPage(authenticated_admin, base_url, settings.default_timeout)
    title = f"Selenium QA Fee {unique_suffix()}"
    page.open_fees()
    page.create_fee(SEED_STUDENT_ID, title, "1000", "2027-01-15")
    assert "fee" in page.wait_for_toast("fee").lower()
    page.record_payment(title, "500", SIMULATED_UPI, "Selenium regression payment")
    assert "payment" in page.wait_for_toast("payment").lower()
