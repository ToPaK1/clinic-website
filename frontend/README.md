# Carely frontend

Responsive React + Vite interface for the Clinic Website API.

## Requirements
- Node.js 20+
- npm
- The backend API running at `http://localhost:5000`

## Setup
```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` and set `VITE_API_URL` if your API is hosted somewhere other than `http://localhost:5000/api`.

Windows PowerShell:
```powershell
Copy-Item .env.example .env
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Included
- Responsive landing page and doctor directory with search and specialty filter
- Patient registration and login using the backend JWT API
- Appointment booking, appointment history, and cancellation of pending requests
- Admin dashboard for doctor creation/editing and appointment status management
- Sign out and persistent login session
- Accessible labels, loading states, empty states, and API error messages

## API
The app expects the endpoints documented in `../docs/API.md`. Authentication tokens are stored in browser local storage. Use HTTPS in production and review storage/session policy before deployment.
