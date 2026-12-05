# CampusCore — College Management System & QA Portfolio

CampusCore is a realistic college-administration application built as a safe, repeatable test target for a fresher QA portfolio. It pairs a React admin dashboard with an Express/MongoDB API and includes manual testing, Selenium/Pytest automation, Postman API checks, database-validation examples, and Jira-ready defect documentation.

## What it demonstrates

- Functional, smoke, sanity, regression, positive, negative, and boundary-value testing
- Authentication, role-based authorization, protected routes, field validation, and error handling
- Student, faculty, course, attendance, and simulated fee-payment workflows
- REST API testing, MongoDB validation, and SQL learning queries
- Selenium 4 Page Object Model tests with explicit waits, screenshots, logs, Pytest markers, and HTML reports
- Professional test plans, meaningful test cases, defect lifecycle guidance, and Jira workflow material

## Repository layout

```text
college-management/
├── frontend/                 React + Vite + Tailwind application
├── backend/                  Express + MongoDB + Mongoose REST API
├── automation/               Selenium + Pytest Page Object Model framework
├── manual-testing/           Test plan, scenarios, execution material, test cases CSV
├── bug-reports/              Defect template and reproducible sample reports
├── postman/                  Collection and environment exports
├── database-testing/         MongoDB checks and SQL learning material
├── jira-documentation/       Jira setup, workflow, stories, and JQL examples
├── render.yaml               Render backend blueprint
└── README.md
```

## Application roles

| Role | Typical access |
| --- | --- |
| Admin | All modules, user-data management, reset tooling |
| Faculty | Dashboard, students, faculty, courses, attendance, and fees subject to API policy |
| Student | Dashboard, course, attendance, and fee views scoped by API policy |

## Quick start

### 1. Start MongoDB

Use a local MongoDB instance or a MongoDB Atlas connection string. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a strong `JWT_SECRET`.

### 2. Start the API

```powershell
cd backend
npm install
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default. Check `GET /health` before using the UI.

### 3. Start the frontend

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

For the full API-backed application, set the following in `frontend/.env.local`:

```env
VITE_DATA_MODE=api
VITE_API_BASE_URL=http://localhost:5000/api
```

The UI also supports `VITE_DATA_MODE=local`, a browser-local demonstration mode that lets the interface be reviewed without MongoDB. It is intentionally separate from the real API workflow.

### 4. Run browser automation

```powershell
cd automation
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -m smoke
pytest -m regression --html=reports/regression.html --self-contained-html
```

Configure the application URL and test accounts with the documented automation environment variables. Selenium Manager can obtain a compatible driver; no hard-coded driver path is required.

## API overview

All application endpoints are under `/api` and require a bearer token except login and health checks.

- `POST /api/auth/login`
- `GET /api/dashboard`
- `GET|POST /api/students`, `GET|PUT|DELETE /api/students/:id`
- `GET|POST /api/faculty`, `GET|PUT|DELETE /api/faculty/:id`
- `GET|POST /api/courses`, `GET|PUT|DELETE /api/courses/:id`
- `GET|POST /api/attendance`
- `GET|POST /api/fees`, `GET /api/fees/:id`, `POST /api/fees/:id/payments`

Resource responses use a predictable `{ success, data, message }` envelope. See the Postman collection for endpoint-level assertions, negative cases, and variables.

## Testing artefacts

| Area | Location |
| --- | --- |
| Test plan and scenarios | `manual-testing/` |
| Detailed manual test cases | `manual-testing/test-cases.csv` |
| Defect template and samples | `bug-reports/` |
| Browser automation | `automation/` |
| Postman assets | `postman/` |
| SQL and MongoDB checks | `database-testing/` |
| Jira workflow and JQL | `jira-documentation/` |

Sample defects are clearly labelled as reproducible test observations or training examples. They do not claim to have been created in an external Jira project.

## Deployment

- Deploy `frontend/` to Vercel. `frontend/vercel.json` retains client-side routes on refresh.
- Deploy `backend/` to Render using `render.yaml`, then set `MONGODB_URI`, `JWT_SECRET`, and allowed client origin values in Render.
- Update `VITE_API_BASE_URL` in Vercel to `<your-render-url>/api` and set `VITE_DATA_MODE=api`.

Do not commit `.env` files, MongoDB credentials, JWT secrets, or real user passwords. No live deployment URLs are claimed in this repository until you create those deployments.

## Publish to GitHub

Review the ignored files before publishing, then create the repository under your own account:

```powershell
git init
git add .
git commit -m "Build CampusCore college management QA portfolio"
gh repo create college-management-qa --private --source . --push
```

If you do not use the GitHub CLI, create an empty repository in GitHub and add its HTTPS remote with `git remote add origin <repository-url>` before pushing `main`. Never force-push over an existing repository unless you have deliberately reviewed its history.

## QA learning outcomes

This project is designed to support interview discussions about requirement analysis, test design, test-data control, defect lifecycle, API/database verification, maintainable browser automation, and regression-risk assessment. It deliberately keeps simulated payments and seeded data so test runs remain safe and repeatable.
