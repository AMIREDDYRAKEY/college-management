# Manual Test Execution Log

Use this log only after running the application against the named test environment. Until then, leave every outcome as `Not Executed`.

## Run metadata

| Field | Value |
| --- | --- |
| Build or commit | Not recorded |
| Test environment URL | Not recorded |
| API base URL | Not recorded |
| Database name | Dedicated test database only |
| Browser and version | Not recorded |
| Executor | Not recorded |
| Execution date | Not recorded |
| Seed/reset command | Not recorded |

## Result summary

| Suite | Planned | Passed | Failed | Blocked | Not Executed | Defect references |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Smoke | 11 | 0 | 0 | 0 | 11 | None recorded |
| Login and authorization | 17 | 0 | 0 | 0 | 17 | None recorded |
| Dashboard | 5 | 0 | 0 | 0 | 5 | None recorded |
| Students | 14 | 0 | 0 | 0 | 14 | None recorded |
| Faculty | 8 | 0 | 0 | 0 | 8 | None recorded |
| Courses | 7 | 0 | 0 | 0 | 7 | None recorded |
| Attendance | 7 | 0 | 0 | 0 | 7 | None recorded |
| Fees | 10 | 0 | 0 | 0 | 10 | None recorded |
| Total | 68 | 0 | 0 | 0 | 68 | None recorded |

## Per-case evidence

| Test Case ID | Result | Actual result | Evidence | Defect ID | Retest result |
| --- | --- | --- | --- | --- | --- |
| Enter test case ID | Not Executed | Record observed behavior after execution | Screenshot, video, API response, or log path | Leave blank when no defect | Not run |

## Execution rules

1. Reset only the dedicated test database before a destructive suite.
2. Use a unique test ID such as `STUQA<timestamp>` for records that will be created or deleted.
3. Attach evidence to every failure and use the bug-report template before assigning a defect ID.
4. Mark a case `Blocked` only when an external dependency prevents completion. Explain the blocker.
5. Do not mark a test Passed from code review or expected behavior alone. Record an observed result.
