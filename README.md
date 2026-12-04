# CareBubbles — Hospital Information and Emergency Management System

**Course:** BCSC1003 — Database Management System  
**Set:** 13  
**Project Type:** Full-Stack Web Application with Role-Based Authentication

A cheerful, bubble-themed hospital management platform with three role-based dashboards (Patient, Doctor, Management), built with React, Node.js, Express and MySQL.

---

## Features

- 🔐 **Single login page with role selection** — Patient / Doctor / Management, verified server-side
- 👤 **Patient self-registration** with secure bcrypt password hashing
- 🏥 **Patient Portal** — appointments, medical history, prescriptions, lab reports, payments, profile
- 🩺 **Doctor Portal** — schedule, patients, diagnoses, prescriptions, lab orders
- 🛠 **Management Portal** — full hospital administration, all 14 modules
- Complete CRUD for patients, doctors, departments, appointments, admissions, rooms (with allocation & transfer history), diagnoses, medicines, prescriptions (multi-medicine), laboratory, payments
- Three mandatory DBMS queries with live SQL execution and visible SQL
- JWT authentication with HttpOnly cookies, role-based access control, login rate limiting
- CareBubbles pastel design system: Nunito + DM Sans, floating bubbles, puppet-doctor illustrations

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Recharts |
| Backend | Node.js, Express.js |
| Database | MySQL (mysql2 pool, parameterized queries) |
| Auth | bcrypt, jsonwebtoken (HttpOnly cookies), express-rate-limit |

---

## Project Structure

```
CareBubbles/
├── database/
│   ├── schema.sql          ← Full MySQL schema (15 tables)
│   ├── seed.sql            ← Sample data (100 patients, 14 doctors…)
│   └── auth_migration.sql  ← users + password_reset_tokens tables
├── backend/
│   └── src/
│       ├── config/         ← MySQL connection pool
│       ├── controllers/     ← 13 controllers incl. auth + portals
│       ├── middleware/      ← error handler + auth/RBAC
│       ├── routes/          ← REST routes
│       └── app.js / server.js
└── frontend/
    └── src/
        ├── components/      ← layout, ui, forms, auth
        ├── pages/
        │   ├── auth/        ← Login, Register, Forgot/Reset password
        │   ├── patient/     ← Patient portal (8 pages)
        │   ├── doctor/      ← Doctor portal (7 pages)
        │   └── *.jsx         ← Management pages (14 pages)
        ├── context/         ← AuthContext
        └── services/api.js  ← Axios API layer
```

---

## Local Setup

### 1. MySQL

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p hospital_db < database/seed.sql
mysql -u root -p hospital_db < database/auth_migration.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # then set DB_PASSWORD and JWT_SECRET
npm install
npm run dev               # http://localhost:5000
```

`.env` contents:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=hospital_db
PORT=5000
NODE_ENV=development
JWT_SECRET=<generate a long random string>
COOKIE_SECURE=false
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Vite proxies `/api/*` to the backend (update the proxy target if your backend port differs).

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Management (Admin) | admin@carebubbles.com | Admin@12345 |
| Doctor | doctor@carebubbles.com | Doctor@12345 |
| Patient | patient@carebubbles.com | Patient@12345 |

> ⚠️ Change the admin password after first login (or before any real deployment).

---

## API Overview

Auth: `POST /api/auth/login`, `/register`, `/logout`, `GET /auth/me`, `POST /forgot-password`, `/reset-password`, `PUT /change-password`, `POST /create-doctor-account` (admin only)

Portals: `/api/portal/patient/*` (patient only), `/api/portal/doctor/*` (doctor only)

Management: `/api/patients`, `/api/doctors`, `/api/departments`, `/api/appointments`, `/api/admissions`, `/api/rooms` (+ `/allocations`, `/allocations/transfer`), `/api/diagnoses`, `/api/medicines`, `/api/prescriptions`, `/api/laboratory/*`, `/api/payments`, `/api/dashboard/*`, `/api/dbms-queries/*`

All protected routes verify the JWT (cookie or Bearer header) and the role server-side.

---

## DBMS Queries (Set 13)

1. **Doctors with > 50 distinct patients** — `HAVING COUNT(DISTINCT patient_id) > 50`
2. **Department with highest average consultation fee** — subquery max of `AVG(consultation_fee)` on completed appointments
3. **Patients consulting ≥ 3 departments** — `HAVING COUNT(DISTINCT department_id) >= 3`

Run them live in the app: **DBMS Queries** page → *Run All Queries*.

---

## Security Notes

- Passwords hashed with bcrypt (12 rounds); never stored or returned in plaintext
- JWT in HttpOnly, SameSite=Lax cookie (Secure in production)
- Rate-limited login (10 attempts / 15 min); generic forgot-password responses (no email enumeration)
- Parameterized SQL everywhere; secrets via `.env` (never committed)
- Doctors can only access patients they have consulted (server-enforced)
- This is an academic demo — review thoroughly before production use

---

## Deployment

See the **Deployment Guide** section in the repository wiki / DEPLOYMENT.md for full platform options (Render, Railway, Vercel + Neon/PlanetScale, Docker).
