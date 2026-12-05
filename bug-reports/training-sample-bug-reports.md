# Training Sample Bug Reports

These are realistic writing examples for a QA portfolio. They are **not actual defects discovered in this repository**. Do not file, count, or present them as observed defects unless a tester first reproduces each issue on a named build and replaces the placeholders with real evidence.

## Sample 1: duplicate attendance record

| Field | Example value |
| --- | --- |
| Bug ID | TRAIN-CMS-001 |
| Title | A second attendance submission creates a duplicate for the same student and date |
| Module | Attendance |
| Environment | To be completed after reproduction |
| Preconditions | A student already has attendance recorded for a selected date. |
| Steps to reproduce | 1. Sign in as Faculty. 2. Mark a student Present for a date. 3. Submit Absent for the same student and date. 4. Filter by that student and date. |
| Expected result | One record exists and its status is updated. |
| Actual result | Not observed. Training example only. |
| Severity | Major |
| Priority | P1 |
| Status | Not a real issue. Do not file. |
| Evidence | Required before filing |

## Sample 2: overpayment accepts an amount above balance

| Field | Example value |
| --- | --- |
| Bug ID | TRAIN-CMS-002 |
| Title | Simulated fee payment accepts an amount greater than the outstanding balance |
| Module | Fees |
| Environment | To be completed after reproduction |
| Preconditions | A fee record has a remaining balance of ₹1,000. |
| Steps to reproduce | 1. Sign in as Admin. 2. Open the fee record. 3. Enter ₹1,001 as payment. 4. Submit. |
| Expected result | Validation blocks the payment and amounts remain unchanged. |
| Actual result | Not observed. Training example only. |
| Severity | Critical |
| Priority | P0 |
| Status | Not a real issue. Do not file. |
| Evidence | Required before filing |

## Sample 3: invalid mobile number persists

| Field | Example value |
| --- | --- |
| Bug ID | TRAIN-CMS-003 |
| Title | Student form saves a mobile number with fewer than 10 digits |
| Module | Students |
| Environment | To be completed after reproduction |
| Preconditions | Admin is allowed to create students. |
| Steps to reproduce | 1. Open Add Student. 2. Complete all required fields. 3. Enter a nine-digit mobile number. 4. Save. |
| Expected result | Form rejects the mobile value and does not create a record. |
| Actual result | Not observed. Training example only. |
| Severity | Major |
| Priority | P1 |
| Status | Not a real issue. Do not file. |
| Evidence | Required before filing |

## Sample 4: expired token exposes protected data

| Field | Example value |
| --- | --- |
| Bug ID | TRAIN-CMS-004 |
| Title | Protected students endpoint returns data with an expired JWT |
| Module | API Authorization |
| Environment | To be completed after reproduction |
| Preconditions | Obtain an expired or otherwise invalid test JWT. |
| Steps to reproduce | 1. Call GET `/api/students` with the expired token. 2. Inspect status and response body. |
| Expected result | API responds with 401 and no student data. |
| Actual result | Not observed. Training example only. |
| Severity | Blocker |
| Priority | P0 |
| Status | Not a real issue. Do not file. |
| Evidence | Required before filing |

## Sample 5: course search does not reset

| Field | Example value |
| --- | --- |
| Bug ID | TRAIN-CMS-005 |
| Title | Clearing course search does not restore the full list |
| Module | Courses |
| Environment | To be completed after reproduction |
| Preconditions | Course list contains more than one record. |
| Steps to reproduce | 1. Search for one known course. 2. Clear the search text. 3. Observe the table. |
| Expected result | Full unfiltered list returns and pagination resets appropriately. |
| Actual result | Not observed. Training example only. |
| Severity | Minor |
| Priority | P2 |
| Status | Not a real issue. Do not file. |
| Evidence | Required before filing |
