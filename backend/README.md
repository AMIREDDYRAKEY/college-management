# Backend API

Copy `.env.example` to `.env`, set a MongoDB connection string and a unique JWT secret, then run:

```powershell
npm install
npm run seed
npm run dev
```

The API exposes a public `GET /health` endpoint and protected resources under `/api`. Use `npm run reset` only for the dedicated local/test database; it deletes and recreates seed records.

Seed account emails are `admin@campuscore.edu`, `faculty@campuscore.edu`, and `student@campuscore.edu`. Their passwords are taken exclusively from the `SEED_*_PASSWORD` variables in your local `.env` file.
