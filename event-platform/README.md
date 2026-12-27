# EventFlow — Event Registration & Ticketing Platform

Full-stack SaaS platform for automating college event registrations, Razorpay Test Mode ticketing, QR code attendance validation, and real-time analytics.

## Architecture

- **Frontend (`frontend/`):** React 19 + Vite + CSS
- **Backend (`backend/`):** Node.js + Express.js REST API with JWT authentication, role-based access (`admin` / `participant`), Razorpay Test Mode order creation & HMAC-SHA256 signature verification, QR code generation (`qrcode`), and CSV export
- **Database (`supabase/schema.sql`):** PostgreSQL / Supabase relational schema (`users`, `events`, `participants`, `bookings`, `payments`, `tickets`, `attendance`) with automatic local JSON store fallback (`backend/data/db.json`) for zero-config local execution
- **Deployment:** Vercel / Netlify (frontend) and Render (backend via `render.yaml`)

## Local Setup

### 1. Backend
```powershell
cd event-platform/backend
copy .env.example .env
npm.cmd install
npm.cmd run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend
```powershell
cd event-platform/frontend
copy .env.example .env
npm.cmd install
npm.cmd run dev
```
Frontend runs on `http://localhost:5173`.

## Demo Credentials

- **Admin:** `admin@campus.edu` / `Admin@123`
- **Participant:** `student@campus.edu` / `Student@123`

## Deployment

1. **Database:** Run `supabase/schema.sql` in your Supabase SQL Editor and set `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` on Render.
2. **Backend (Render):** Deploy using `render.yaml` and configure `FRONTEND_ORIGIN`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `JWT_SECRET`.
3. **Frontend (Vercel / Netlify):** Deploy `frontend/` and set `VITE_API_URL` to your Render backend URL (`https://<your-service>.onrender.com/api`).

## Support Contact

Phone: `+91 123456789`
