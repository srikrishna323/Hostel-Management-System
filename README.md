# 🏛️ HostelHub — MERN Hostel Management System

A full-stack hostel room allocation and management portal built with MongoDB, Express, React, and Node.js.

---

## Features

- **Admin**: Add/edit/delete rooms, approve allocations, manage complaints
- **Student**: Register, browse rooms, request allocation, submit maintenance complaints
- JWT Authentication with role-based access (Admin / Student)
- Capacity enforcement — rooms auto-lock when full
- Complaint tracking: Pending → In Progress → Resolved → Closed

---

## Project Structure

```
hostel-management/
├── server/          # Express + MongoDB API
│   ├── models/      # Mongoose schemas
│   ├── routes/      # API routes
│   ├── middleware/  # JWT auth middleware
│   └── index.js
└── client/          # React frontend
    └── src/
        ├── pages/
        ├── components/
        └── context/
```

---

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd server
npm install
# Edit .env with your MongoDB URI
npm run dev
```

Server runs on: `http://localhost:5000`

### 2. Frontend

```bash
cd client
npm install
npm start
```

App runs on: `http://localhost:3000`

---

## Environment Variables (`server/.env`)

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_secret_key_here
```

---

## Demo Credentials

After seeding or manually registering:

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@hostel.com       | admin123    |
| Student | student@hostel.com     | student123  |

---

## API Endpoints

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | /api/auth/register              | Register user            |
| POST   | /api/auth/login                 | Login                    |
| GET    | /api/rooms                      | Get all rooms            |
| POST   | /api/rooms                      | Add room (admin)         |
| PUT    | /api/rooms/:id                  | Update room (admin)      |
| DELETE | /api/rooms/:id                  | Delete room (admin)      |
| GET    | /api/allocations                | Get allocations          |
| POST   | /api/allocations/request        | Request allocation       |
| PUT    | /api/allocations/:id/status     | Update status (admin)    |
| GET    | /api/complaints                 | Get complaints           |
| POST   | /api/complaints                 | Submit complaint         |
| PUT    | /api/complaints/:id/status      | Update status (admin)    |
| GET    | /api/students                   | Get all students (admin) |

---

## Tech Stack

- **Frontend**: React 18, React Router v6, Axios
- **Backend**: Node.js, Express 4
- **Database**: MongoDB with Mongoose
- **Auth**: JWT + bcryptjs
- **Fonts**: Syne (display) + DM Sans (body)
