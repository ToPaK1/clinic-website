# Clinic Website

Clinic appointment booking platform. The repository currently contains the REST API backend.

## Repository layout

```text
clinic-website/
├── backend/
│   ├── data/                 # Runtime SQLite database (created automatically)
│   ├── src/
│   │   ├── config/           # Database configuration and schema
│   │   ├── middleware/       # Authentication and authorization
│   │   ├── routes/           # REST API endpoints
│   │   └── server.js         # Express entry point
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── README.md
├── docs/
│   ├── API.md
│   └── PROJECT_STRUCTURE.md
└── README.md
```

## Backend quick start

Requirements: Node.js 20+ and npm.

```bash
cd backend
npm install
```

Copy `.env.example` to `.env`, then set `JWT_SECRET` to a random value of at least 32 characters.

Windows PowerShell:
```powershell
Copy-Item .env.example .env
npm run dev
```

macOS/Linux:
```bash
cp .env.example .env
npm run dev
```

The API listens on `http://localhost:5000` by default. Check `/api/health`.

See [backend setup](backend/README.md), [API reference](docs/API.md), and [project structure](docs/PROJECT_STRUCTURE.md).

## Current functionality

- Patient registration and login with JWT authentication
- Public doctor directory and admin doctor management
- Appointment booking with duplicate-slot protection
- Patient appointment history and cancellation
- Admin appointment status management
- SQLite persistence

## Development notes

- Never commit `.env`, database files, or real patient information.
- Patient registration cannot assign the admin role.
- No default admin credentials are shipped.
- Backend changes currently live on `backend-initial-setup`; they have not been runtime-tested or merged into `main`.
