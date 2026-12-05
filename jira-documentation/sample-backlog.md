# Sample User Stories and Sprint Tasks

These are planning examples, not issues created in a real Jira workspace.

## User stories

### CMSQA-101: Admin manages students

**As an** administrator, **I want** to create, view, update, search, and remove student records **so that** enrollment data remains accurate.

Acceptance criteria:

- Required field, email, mobile, duplicate ID, and duplicate email validation is visible.
- A successful create and update persists after reload.
- Delete requires a confirmation and removes only the selected record.
- Unauthorized users cannot execute mutation endpoints.

### CMSQA-102: Faculty records attendance

**As a** faculty member, **I want** to mark student attendance by date **so that** daily attendance is recorded consistently.

Acceptance criteria:

- Faculty can select a student, date, and Present or Absent status.
- A repeated student/date submission updates the existing record according to policy.
- Lists support student and date filters.
- Students cannot alter attendance.

### CMSQA-103: Admin records simulated fee payments

**As an** administrator, **I want** to record simulated fee payments **so that** fee status and balances are visible without using a real payment gateway.

Acceptance criteria:

- A payment cannot be zero, negative, or greater than remaining balance.
- Paid amount, balance, payment history, and payment status update together.
- Paid, Partial, and Pending fee records can be filtered.

## Sample sprint tasks

| Key | Task | Component | Definition of done |
| --- | --- | --- | --- |
| CMSQA-201 | Build JWT authentication middleware | API | Missing and invalid tokens return a consistent 401 response. |
| CMSQA-202 | Add student CRUD validation | Students | Duplicate and malformed data tests pass. |
| CMSQA-203 | Create attendance upsert endpoint | Attendance | Same student/date has one record and API tests pass. |
| CMSQA-204 | Create fee payment transaction logic | Fees | Overpayment is blocked and payment history persists. |
| CMSQA-205 | Add Selenium smoke suite | Automation | Login, dashboard, student, attendance, and fee smoke tests execute with reports. |
| CMSQA-206 | Export Postman collection | API | Collection runs against dedicated test environment without hard-coded token. |
| CMSQA-207 | Execute manual regression suite | QA | Execution log and defect references are updated with observed results. |
