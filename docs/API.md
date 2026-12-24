# REST API reference

Base URL: `http://localhost:5000`

Protected endpoints require `Authorization: Bearer <jwt>`.

## Health

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | API health check |

## Authentication

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a patient account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/auth/me` | Authenticated | Get the current user's profile |

Register body:
```json
{ "name": "Jane Doe", "email": "jane@example.com", "password": "minimum8chars" }
```

Login body:
```json
{ "email": "jane@example.com", "password": "minimum8chars" }
```

Successful authentication returns `token` and `user`.

## Doctors

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/doctors` | Public | List active doctors |
| POST | `/api/doctors` | Admin | Create a doctor |
| PATCH | `/api/doctors/:id` | Admin | Update doctor details or active state |

Doctor fields: `name`, `specialty`, `bio`, `image_url`; updates may also include `is_active`.

## Appointments

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/appointments` | Authenticated | List own appointments; admins see all |
| POST | `/api/appointments` | Authenticated | Book an appointment |
| PATCH | `/api/appointments/:id/status` | Admin | Change appointment status |
| DELETE | `/api/appointments/:id` | Owner/admin | Cancel a pending own appointment or delete as admin |

Booking body:
```json
{
  "doctor_id": 1,
  "appointment_date": "2027-01-15",
  "appointment_time": "10:30"
}
```

Appointment times use 24-hour `HH:mm`. A doctor cannot have two appointments in the same date/time slot. Allowed statuses: `pending`, `confirmed`, `cancelled`, `completed`.

## Error format

Errors use a JSON object with a `message` field. Common status codes: `400` invalid input, `401` missing/invalid authentication, `403` insufficient permissions, `404` missing resource, and `409` conflict.
