# SQL Learning and MongoDB Database Validation

The College Management System application uses MongoDB through Mongoose. The SQL examples below are learning exercises for a hypothetical relational college database. They are not queries executed against the application's MongoDB database.

## Hypothetical relational schema

| Table | Purpose | Key fields |
| --- | --- | --- |
| `students` | Student records | `student_id`, `full_name`, `email`, `department` |
| `faculty` | Faculty records | `faculty_id`, `name`, `email`, `department` |
| `courses` | Course catalog | `course_id`, `course_name`, `credits` |
| `attendance` | Daily attendance | `attendance_id`, `student_id`, `attendance_date`, `status` |
| `fees` | Fee balances | `fee_id`, `student_id`, `total_amount`, `paid_amount`, `status` |

## SQL practice queries

```sql
-- SELECT: view active student data
SELECT student_id, full_name, email, department
FROM students
WHERE department = 'Computer Science'
ORDER BY full_name ASC;

-- INSERT: add a test student
INSERT INTO students (student_id, full_name, email, mobile, department)
VALUES ('STUQA1001', 'QA Test Student', 'qa.student@example.test', '9876543210', 'Computer Science');

-- UPDATE: change a mobile number
UPDATE students
SET mobile = '9123456789'
WHERE student_id = 'STUQA1001';

-- DELETE: remove the disposable student
DELETE FROM students
WHERE student_id = 'STUQA1001';

-- WHERE: find pending fee balances over ₹1,000
SELECT fee_id, student_id, total_amount, paid_amount
FROM fees
WHERE status = 'Pending' AND (total_amount - paid_amount) > 1000;

-- ORDER BY: show newest attendance records first
SELECT student_id, attendance_date, status
FROM attendance
ORDER BY attendance_date DESC, student_id ASC;

-- GROUP BY: attendance summary per student
SELECT student_id,
       COUNT(*) AS total_records,
       SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present_count
FROM attendance
GROUP BY student_id;

-- JOIN: student fee balances with student names
SELECT s.student_id, s.full_name, f.total_amount, f.paid_amount, f.status
FROM students s
INNER JOIN fees f ON f.student_id = s.student_id
WHERE f.status IN ('Pending', 'Partial');
```

## MongoDB validation checklist

Run these checks only against the dedicated test database after a known API action. Record the API response and the matching MongoDB query result in the manual execution log.

| Test objective | API action | MongoDB validation | Expected result |
| --- | --- | --- | --- |
| Verify student save | `POST /api/students` | `db.students.findOne({ studentId: '<created ID>' })` | ID, email, and all submitted fields match API response. |
| Verify student update | `PATCH /api/students/:id` | `db.students.findById('<id>')` | Updated field changes and unrelated fields persist. |
| Verify student deletion | `DELETE /api/students/:id` | `db.students.findById('<id>')` | Query returns no record and API no longer lists it. |
| Verify duplicate prevention | Repeat create with same ID or email | `db.students.countDocuments({ studentId: '<ID>' })` | One record only; API returns validation or conflict error. |
| Verify attendance upsert | Mark same student/date twice | `db.attendances.countDocuments({ student: ObjectId('<id>'), date: ISODate('<date>') })` | One record only, with latest allowed status. |
| Verify fee payment | Record simulated payment | `db.fees.findById('<id>')` | Paid amount, status, payment reference, and payment history match API response. |
| Verify dashboard consistency | `GET /api/dashboard` | Count and aggregate MongoDB collections | Dashboard totals equal database calculations. |

## Example MongoDB shell queries

```javascript
// Find one student by business ID
db.students.findOne({ studentId: 'STUQA1001' });

// Verify no duplicate email exists
db.students.countDocuments({ email: 'qa.student@example.test' });

// Inspect an attendance record for one business date
db.attendances.find({ date: '2026-12-04' });

// Check fee status and payment entries
db.fees.findOne(
  { _id: ObjectId('<fee id>') },
  { student: 1, totalAmount: 1, paidAmount: 1, status: 1, payments: 1 }
);

// Compare expected fee balance manually
db.fees.aggregate([
  { $group: { _id: null, expected: { $sum: '$totalAmount' }, collected: { $sum: '$paidAmount' } } },
  { $project: { _id: 0, expected: 1, collected: 1, pending: { $subtract: ['$expected', '$collected'] } } }
]);
```

## Data-safety rules

- Configure `NODE_ENV=test` and a dedicated `MONGO_URI_TEST` before reset, seed, or destructive checks.
- Never use an Atlas production connection string in automated tests.
- Use a unique QA prefix for created business IDs and delete only those records or reseed the isolated test database.
- Avoid printing tokens, passwords, or unredacted personal information in test output.
