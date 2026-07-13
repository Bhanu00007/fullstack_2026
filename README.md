# Ucab - Premium Cab Booking Platform (MERN Stack)

Ucab is a complete, production-ready, full-stack cab booking web application built using the MERN stack (MongoDB, Express, React, Node). It provides role-based workflows for **Riders**, **Drivers**, and **Administrators** to manage cab selection, reservation parameters, real-time trip trackers, carbon-offset donations, mid-journey refreshments ordering, credit card payment simulations, and invoice generation.

---

## 🚀 Quick Start Guide

### 1. Prerequisite Installations
Ensure that **Node.js** (v16+) and **MongoDB** are installed and running locally on your system.

### 2. Environment Configurations
Create a `.env` file inside the `server/` directory (already pre-configured for local testing):
```env
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/ucab
JWT_SECRET=super_secret_ucab_jwt_token_key_12345
```

### 3. Database Seeding
To populate default accounts (rider, driver, admin, vehicles) so you don't have to sign up manually:
```bash
cd server
npm run seed
```

### 4. Running Dev Servers
Run the servers concurrently or individually:

- **Start Backend API:**
  ```bash
  cd server
  npm run dev
  ```
  *(Launches on `http://localhost:8000`)*

- **Start Frontend App:**
  ```bash
  cd client
  npm run dev
  ```
  *(Launches on `http://localhost:5173`)*

---

## 🔑 Demo Account Credentials
Use the following pre-seeded logins to experience all role workflows:
- **Rider (User):** `rider@ucab.com` (password: `password123`)
- **Driver Console:** `driver@ucab.com` (password: `password123`)
- **Administrator Panel:** `admin@ucab.com` (password: `password123`)

---

## 📁 Directory Structure

```
mern-project/
  ├── client/               # React SPA Frontend (Vite-based)
  │   ├── public/           # Static assets (including premium taxi illustrations)
  │   └── src/
  │       ├── api.js        # Axios instance configured with Auth JWT headers
  │       ├── App.jsx       # Client routes and navigation wrapper
  │       ├── index.css     # Premium Obsidian & Glowing Amber styling rules
  │       ├── components/   # NavBar, ProtectedRoute (RBAC security guards)
  │       └── pages/        # Rider dashboard, Cabs lists, Driver Console, Admin KPI panels
  │
  └── server/               # Express.js Backend Server
      ├── server.js         # REST route configurations and static asset mounts
      ├── db/config.js      # MongoDB database connector
      ├── db/seed.js        # Collections seeder (Riders, Drivers, Cars)
      ├── controllers/      # MVC controllers (Auth, Bookings, Payments, Analytics)
      ├── middlewares/      # JWT authentication and Multer multipart config
      ├── models/           # Mongoose schemas (Users, Vehicles, Rides, Receipts)
      └── routes/           # Routing groups for API endpoints
```

---

## 📡 REST API Documentation

### Rider & Drivers Authentication
- `POST /api/users/register` — Signup new Riders.
- `POST /api/drivers/register` — Signup new Driver accounts.
- `POST /api/users/login` — Unified Login endpoint. Returns user metadata and JWT token.
- `GET /api/users/profile` — Fetch details of current profile.

### Fleet Car categories
- `GET /api/cars` — Browse available cabs with search, category type, and price filters.
- `POST /api/cars` — Admin-only vehicle creation (supports multipart cover photo uploads).
- `PUT /api/cars/:id` — Admin-only vehicle modification.
- `DELETE /api/cars/:id` — Admin-only vehicle removal.

### Booking & Tracking Transactions
- `POST /api/rides/book` — Reserve a ride with discount codes, donations, and snacks.
- `GET /api/rides/user` — Lists all ride history for logged-in riders.
- `GET /api/rides/driver` — Lists all assigned ride queue for drivers.
- `PUT /api/rides/:id/status` — Advance ride milestones (`accepted` → `started` → `in_progress` → `completed`).
- `PUT /api/rides/:id/refreshment` — Order mid-journey cabin refreshments.
- `POST /api/payments` — Process payment (credits driver earnings, marks booking as paid).
- `GET /api/payments/receipt/:rideId` — Compile printable trip invoice details.

### Administrator dashboard
- `GET /api/admin/dashboard` — Metric dashboard aggregations.
