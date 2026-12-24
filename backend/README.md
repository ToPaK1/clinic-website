# Clinic Website API

Node.js + Express REST API with SQLite.

## Requirements
- Node.js 20 or newer
- npm

## Setup
```bash
cd backend
npm install
cp .env.example .env
```

Set `JWT_SECRET` in `.env` to a random secret of at least 32 characters. Update `CLIENT_ORIGIN` to the frontend origin if it differs from `http://localhost:4200`.

## Run
```bash
npm run dev
```

The API runs at `http://localhost:5000`. SQLite creates `data/clinic.sqlite` automatically.

## Endpoints
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed-in |
| GET | `/api/doctors` | Public |
| POST | `/api/doctors` | Admin |
| PATCH | `/api/doctors/:id` | Admin |
| GET | `/api/appointments` | Signed-in (admins see all) |
| POST | `/api/appointments` | Signed-in |
| PATCH | `/api/appointments/:id/status` | Admin |
| DELETE | `/api/appointments/:id` | Owner (pending only) or admin |

Send JWTs using `Authorization: Bearer <token>`.

## Admin account
No default administrator password is created. Promote a trusted account manually in the local SQLite database after registering it:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```
Do not expose this operation as a public API endpoint.

## Notes
- Patient registration always creates a patient account; clients cannot choose the admin role.
- Passwords are hashed with bcrypt.
- Appointment time slots are unique per doctor.
- This starter API intentionally does not collect diagnosis or other sensitive medical details.
