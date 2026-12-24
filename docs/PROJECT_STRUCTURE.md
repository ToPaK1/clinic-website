# Project structure and conventions

## Current layout

```text
backend/
├── data/                     # Runtime SQLite database (not committed)
├── src/
│   ├── config/
│   │   └── database.js       # SQLite connection, schema and starter doctors
│   ├── middleware/
│   │   └── auth.js           # JWT authentication and admin authorization
│   ├── routes/
│   │   ├── auth.js           # Registration, login and current-user endpoint
│   │   ├── doctors.js        # Doctor directory and admin management
│   │   └── appointments.js   # Booking, listing, status and cancellation
│   └── server.js             # Express setup and route mounting
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Responsibilities

- `config`: infrastructure setup such as database connection and schema.
- `middleware`: cross-cutting request concerns such as authentication and role checks.
- `routes`: HTTP endpoints, request validation, and database operations.
- `server.js`: configures Express and starts the HTTP server.

## Conventions

1. Keep secrets in environment variables; commit only `.env.example`.
2. Use parameterized SQL statements for database input.
3. Require authentication for patient-specific data.
4. Require the admin role for management operations.
5. Return consistent JSON error messages and appropriate HTTP status codes.
6. Do not store diagnoses, medical notes, or unnecessary sensitive health information in this starter project.

## Planned growth

As the API grows, move business logic out of route modules into `controllers/` and `services/`, add request schemas under `validators/`, and add automated tests under `tests/`. These layers are documented as future work, not as implemented code.
