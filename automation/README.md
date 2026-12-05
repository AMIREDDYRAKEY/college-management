# Selenium and Pytest Automation

This framework uses Selenium 4, Pytest, Page Object Model, explicit waits, screenshots on failure, structured logs, and pytest-html reports.

## Safety

- Copy `.env.example` to `.env` and provide credentials for a dedicated test environment only.
- Start the frontend and backend before running UI tests.
- Keep `RUN_MUTATION_TESTS=false` unless the configured database is isolated and can be reset. Mutation tests create and delete QA records.
- Never place `.env`, screenshots containing personal data, reports, or logs with secrets in source control.

## Setup

```powershell
cd automation
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Selenium Manager resolves a compatible ChromeDriver automatically when Chrome is installed. Set `CHROME_BINARY` in `.env` only if the browser is in a non-standard location.

## Commands

```powershell
# critical login/dashboard navigation coverage
pytest -m smoke --html=reports/smoke-report.html --self-contained-html

# all non-mutating regression tests
pytest -m regression --html=reports/regression-report.html --self-contained-html

# isolated test database only: permit create/update/delete scenarios
pytest -m "regression or smoke" --run-mutations --html=reports/full-report.html --self-contained-html

# run negative validation checks
pytest -m negative
```

Artifacts are written under `reports/`, `screenshots/`, and `logs/`. The folders are retained with `.gitkeep`; generated output should remain uncommitted.
