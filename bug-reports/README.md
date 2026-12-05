# Defect Reporting

This folder separates verified observations from training examples. A record becomes an actual defect only after a tester reproduces it on a named build, attaches evidence, and records the observed result.

## Lifecycle

`New → Assigned → In Progress → Fixed → Retest → Closed`

Possible alternative outcomes are `Reopened`, `Rejected`, `Duplicate`, and `Deferred`.

## Evidence standard

- Capture the application URL, build identifier, browser or API client version, user role, and test-data ID.
- Attach a screenshot, browser console excerpt, API response, or video where safe to do so.
- Never include passwords, JWTs, personal data, or production records in evidence.
- Record the exact actual result. Do not infer a failure from source review alone.

The five records in `training-sample-bug-reports.md` are **unverified examples**. They are intentionally not claimed as defects discovered in this project and must not be filed as real issues until reproduced.
