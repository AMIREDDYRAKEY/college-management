# Sample JQL Queries

Update `CMSQA` if the real project key differs.

```jql
-- Open high-impact defects
project = CMSQA AND issuetype = Bug AND statusCategory != Done AND priority in (P0, P1)
ORDER BY priority ASC, created DESC

-- Bugs awaiting QA retest
project = CMSQA AND issuetype = Bug AND status = Retest
ORDER BY updated DESC

-- Defects in the attendance component
project = CMSQA AND issuetype = Bug AND component = Attendance
ORDER BY created DESC

-- Issues linked to regression testing
project = CMSQA AND labels = regression
ORDER BY updated DESC

-- Work assigned to the current user in current sprint
project = CMSQA AND assignee = currentUser() AND sprint in openSprints()
ORDER BY priority ASC, updated DESC

-- Recently reopened defects
project = CMSQA AND issuetype = Bug AND status = Reopened AND updated >= -14d
ORDER BY updated DESC
```
