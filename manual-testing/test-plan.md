# Test Plan: College Management System

## Project overview

CampusCore is a role-based College Management System used by administrators, faculty members, and students to manage student records, faculty, courses, attendance, and fee records. This plan covers the web application and its REST API in the local test environment.

## Testing objectives

- Confirm that the supported user journeys work with valid data.
- Verify validation, duplicate prevention, authorization, and error handling.
- Assess CRUD operations and the consistency of API responses with persisted MongoDB data.
- Provide repeatable smoke, sanity, regression, positive, negative, and boundary test coverage.

## Scope

### In scope

- Authentication, logout, session persistence, and protected routes.
- Dashboard summaries and recent activity.
- Student, faculty, and course CRUD operations.
- Attendance marking, filtering, and updates.
- Fee records, simulated payments, search, and status filtering.
- REST API validation, authentication, authorization, and response contracts.
- Admin, faculty, and student role permissions.
- Responsive usability and important error, loading, empty-state, toast, and confirmation states.

### Out of scope

- Real payment gateway transactions.
- External email/SMS delivery.
- SSO, production load testing, penetration testing, and third-party deployment uptime.
- Browser versions that are not listed in the test environment.

## Test approach

Manual testing begins with risk-based functional scenarios. The smoke suite verifies login, dashboard access, one representative CRUD flow, attendance, and fee payment after every build. Sanity testing targets a changed module after a fix. Regression testing executes the marked regression cases before a release.

Automation uses Python, Selenium 4, Pytest, Page Object Model, explicit waits, screenshots on failures, and pytest-html reports. API checks run from the supplied Postman collection. Database validation compares API outcomes with MongoDB records using non-production seed data.

## Test environment

| Item | Test configuration |
| --- | --- |
| Application | Local frontend and local Express API |
| Browser | Latest stable Chrome and Microsoft Edge |
| Automation | Python 3.10+, Selenium 4, Pytest |
| Database | Dedicated MongoDB test database only |
| Test data | Seeded admin, faculty, student, course, attendance, and fee records |
| API client | Postman or Newman |

## Entry criteria

- A build is deployed to the test environment and its health endpoint returns HTTP 200.
- Required environment variables and test database are configured.
- Seed/reset script completed successfully.
- Test credentials and test-data reset procedure are available.
- Requirements and API contract are reviewed.

## Exit criteria

- All planned smoke cases pass.
- No open blocker or critical defects remain.
- High-severity defects have an agreed disposition.
- Regression suite passes or accepted exceptions are documented.
- Test execution results, evidence, and defect references are recorded.

## Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Shared test data is changed by parallel tests | False failures | Reseed before a suite and use unique test IDs. |
| Production database is used accidentally | Data loss | Require a dedicated test URI and guard seed scripts by environment. |
| Browser timing causes flaky UI tests | Unstable automation | Use explicit waits and stable data-testid locators. |
| Authentication token expires mid-run | Incomplete API coverage | Obtain token in pre-request login flow and rerun from clean environment. |
| Missing API error contract | Inconsistent assertions | Agree response schema before final regression run. |

## Deliverables

- Test plan and scenario catalog.
- Manual test-case CSV and execution evidence.
- Defect reports and defect lifecycle notes.
- Selenium/Pytest source, logs, screenshots, and HTML reports.
- Postman collection and environment export.
- Database-testing and Jira documentation.

## Roles and responsibilities

| Role | Responsibility |
| --- | --- |
| QA Engineer | Design and execute tests, report defects, maintain evidence. |
| Developer | Fix verified defects and provide build notes. |
| Reviewer | Prioritize defects and approve release readiness. |
| Test lead | Own scope, risk assessment, reporting, and exit decision. |

## Defect workflow

New → Assigned → In Progress → Fixed → Retest → Closed. A defect can also be Reopened, Rejected, Duplicate, or Deferred when evidence supports that outcome.

## Test execution reporting

Record test case ID, environment, build, result, defect link, executor, date, and evidence location. Do not mark a case as passed without an observed result. Use `Not Executed` until the application is available for the planned run.
