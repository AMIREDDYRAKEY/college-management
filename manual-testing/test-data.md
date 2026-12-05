# Test Data Guide

The application must use a dedicated non-production test environment. Run the backend reset or seed script before a clean regression execution and never point the automation configuration at production data.

## Suggested accounts

| Role | Identifier | Password source | Intended use |
| --- | --- | --- | --- |
| Admin | Configured `ADMIN_EMAIL` | Local environment only | Full management regression |
| Faculty | Configured faculty account | Local environment only | Attendance and role tests |
| Student | Configured student account | Local environment only | Read-only and access-control tests |

Do not place real secrets in this file, a CSV, screenshots, or source control. Store local credentials in `automation/.env` and use the backend seed configuration for local-only accounts.

## Disposable records

| Entity | Suggested ID | Cleanup |
| --- | --- | --- |
| Student | `STUQA<timestamp>` | Delete after test or reseed |
| Faculty | `FACQA<timestamp>` | Delete after test or reseed |
| Course | `QAT<timestamp>` | Delete after test or reseed |
| Fee | Test student plus `QA Fee <timestamp>` | Reseed after payment test |

Use email addresses under the reserved `.test` domain, for example `qa.student@example.test`.
