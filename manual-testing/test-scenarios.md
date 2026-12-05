# Test Scenarios: College Management System

## Login and session

1. Sign in with a valid email and password.
2. Sign in with a valid username and password.
3. Reject an unknown username or email.
4. Reject an incorrect password without exposing sensitive details.
5. Validate empty and malformed inputs.
6. Verify password masking and show/hide control.
7. Verify remember-me behavior according to the implemented session policy.
8. Verify logout invalidates the session and redirects to login.
9. Verify an unauthenticated visitor cannot open a protected route.
10. Verify forgot-password link behavior and fallback message.

## Dashboard

1. Verify authenticated users can load the dashboard.
2. Verify student, faculty, and course totals match API data.
3. Verify attendance and fee summaries match records.
4. Verify recent activity ordering and empty state.
5. Verify dashboard error and retry behavior when the API fails.

## Student management

1. Create a student with all valid required fields.
2. Validate required fields, invalid email, invalid mobile number, invalid date of birth, and boundary name length.
3. Prevent duplicate student ID and duplicate email.
4. Search by student ID, name, email, or department.
5. View student details.
6. Edit a student and preserve unmodified values.
7. Cancel an add or edit action without saving.
8. Delete a student only after confirmation.
9. Verify pagination, empty state, loading state, and API error state.

## Faculty management

1. Create, search, edit, and delete a faculty record.
2. Validate faculty ID, name, email, department, and designation.
3. Prevent duplicate faculty ID and email.
4. Verify cancellation, confirmation, toast, pagination, and error handling.

## Course management

1. Create, edit, search, and delete a course.
2. Validate course ID, name, department, duration, and credit boundaries.
3. Prevent duplicate course ID.
4. Verify a course cannot be removed when an implemented business rule prohibits it.

## Attendance management

1. Select a student and date, then mark Present or Absent.
2. Validate required student, date, and status.
3. Update an existing student/date attendance record instead of creating a duplicate.
4. Filter records by student and date.
5. Verify list, empty, loading, and API-error states.

## Fee management

1. Create a fee record for a student.
2. Validate fee title, amount, due date, and selected student.
3. Search by student or fee description.
4. Filter Paid, Partial, and Pending records.
5. Record a simulated payment using a valid method.
6. Reject zero, negative, and overpayment amounts.
7. Verify payment reference, total paid, balance, and status update.

## Authorization and API security

1. Verify an Admin can manage all modules.
2. Verify a Faculty member only sees and performs allowed attendance actions.
3. Verify a Student cannot perform administrative CRUD actions.
4. Verify missing, invalid, expired, and insufficient-role JWTs return appropriate API errors.
5. Verify a user cannot access another role's protected frontend route by typing its URL.

## Non-functional checks

1. Verify primary flows on desktop and narrow mobile viewport.
2. Verify keyboard access to forms, modals, and visible focus.
3. Verify readable error messages, labels, and toast announcements.
4. Verify no sensitive password or token appears in UI, logs, or response errors.
