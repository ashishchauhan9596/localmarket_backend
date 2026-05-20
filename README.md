# LocalMart Backend API

This is the dedicated backend service for the LocalMart application, built with **Node.js**, **Express**, **TypeScript**, and **PostgreSQL** (via Prisma ORM). It provides a robust, scalable API for managing users, shops, products, and orders in a multi-vendor marketplace.

## 🚀 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Validation:** Joi (Strict Input Validation)
- **Authentication:** JSON Web Tokens (JWT) & bcryptjs
- **Security:** Helmet, CORS, Rate Limiting

## 📁 Folder Structure

```text
backend/
├── .env                  # Environment variables (Database URL, JWT Secret)
├── package.json          # Dependencies and scripts
├── prisma/
│   └── schema.prisma     # PostgreSQL Database Schema
└── src/
    ├── server.ts         # Main entry point for the Express application
    ├── config/           # Database and security configurations
    ├── controllers/      # Core business logic for handling requests
    ├── middlewares/      # Interceptors (Auth, Validation, Error Handling)
    ├── routes/           # API endpoint definitions mapped to controllers
    ├── utils/            # Helper functions (Password Hashing, Response formatting)
    └── validators/       # Joi schemas for rigorous input validation
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js (v18+)
- pnpm (Package Manager)
- PostgreSQL running locally or remotely

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Environment Variables
Make sure your `.env` file is set up in the `backend` directory. For example:
```env
PORT=5001
DATABASE_URL="postgresql://username:password@localhost:5432/localmarket?schema=public"
JWT_SECRET="your_super_secret_jwt_key"
```

### 3. Database Migration & Setup
Sync the Prisma schema with your PostgreSQL database:
```bash
npx prisma db push
```

### 4. Run the Development Server
```bash
pnpm run dev
```
The server will start on `http://localhost:5001`. You can test it by visiting `http://localhost:5001/api/health`.

---

## 🛡️ Security & Role Management

The system features robust security layers:
1. **Input Validation:** Every payload is validated against strict Joi schemas before hitting the database. Malformed requests are rejected instantly with a structured `400 Bad Request`.
2. **Privilege Protection:** Public users cannot register as `ADMIN` or `VENDOR`. All new registrations default to the `CUSTOMER` role.
3. **Role-Based Access Control (RBAC):** Endpoints are protected by JWT authentication and specific role constraints (e.g., only Vendors can create products; only Admins can elevate user roles).

## 📡 API Endpoints Overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`
- **Shops:** `GET /api/shops`, `POST /api/shops`, `PUT /api/shops/:id`, `GET /api/shops/:id`
- **Products:** `GET /api/products/shop/:shopId`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- **Orders:** `POST /api/orders`, `GET /api/orders/customer`, `GET /api/orders/vendor`, `PUT /api/orders/:id/status`
- **Admin:** `PUT /api/admin/users/:id/role`
