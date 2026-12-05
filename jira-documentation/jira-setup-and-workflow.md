# Jira Setup and Defect Workflow

This documentation describes a suggested Jira setup. No Jira project or issue has been created by this repository.

## Suggested project

| Field | Suggested value |
| --- | --- |
| Project name | College Management QA |
| Project key | CMSQA |
| Template | Scrum software project |
| Issue types | Epic, Story, Task, Bug, Sub-task |
| Components | Authentication, Dashboard, Students, Faculty, Courses, Attendance, Fees, API, Automation, Documentation |
| Versions | `0.1 Local Demo`, `1.0 Portfolio Release` |

## Workflows

### Defect workflow

`New → Assigned → In Progress → Fixed → Retest → Closed`

Valid alternative transitions:

- `Retest → Reopened` when the issue still reproduces.
- `New → Rejected` when expected behavior or evidence does not support a defect.
- `New → Duplicate` when another issue fully captures the same failure.
- `New → Deferred` when product owners agree to postpone the fix.

### Story workflow

`To Do → In Progress → Code Review → QA Ready → Done`

QA should move a story to Done only when the agreed acceptance criteria and required regression coverage pass or approved exceptions are documented.

## Bug issue template

| Field | Guidance |
| --- | --- |
| Summary | `[Module] concise observed failure` |
| Description | Preconditions, steps, expected result, actual result, environment, evidence, and impact |
| Issue type | Bug |
| Priority | P0 to P3 based on user impact and urgency |
| Severity | Use a custom field or labels such as `severity-major` |
| Component | Exact affected module |
| Fix version | Target build if known |
| Labels | `api`, `ui`, `regression`, `security`, `database`, or feature label |
| Attachment | Redacted screenshot, video, network response, or log |

## Task issue template

| Field | Guidance |
| --- | --- |
| Summary | Verb plus concrete deliverable, for example `Create students API Postman tests` |
| Issue type | Task |
| Description | Scope, acceptance criteria, dependencies, and definition of done |
| Component | Relevant module |
| Estimate | Team-agreed estimate |
| Links | Parent story, related bug, blocked-by task, or test case |

## Creating and assigning a verified bug

1. Reproduce the behavior on a named non-production build.
2. Search for an existing issue with the same feature and symptom.
3. Create a Bug using the template and attach safe evidence.
4. Set component, severity, priority, affected version, and reproducibility.
5. Assign it to the agreed owner and link relevant test cases.
6. When a fix is delivered, move to Retest, rerun the exact steps plus impacted regression tests, then Close or Reopen.

Do not create Jira issues from the training sample reports until they are independently reproduced.
