# Mini ERP / CRM (MERN Stack)

A mini ERP/CRM system built with MongoDB, Express.js, React, and Node.js.

## Features

- JWT authentication with role-based access control (Admin, Sales, Warehouse, Accounts)
- Customer management (CRUD, search, follow-up notes)
- Product/inventory management (CRUD, low-stock alerts)
- Stock In/Out with movement history
- Sales Challans with product snapshotting (name/SKU/price captured at creation time)
- Automatic stock deduction when a challan is confirmed, with insufficient-stock validation
- Dashboard with summary cards

## Tech Stack

**Frontend:** React (Vite), React Router, Axios, Tailwind CSS, React Toastify
**Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs

## Project Structure

```
mini-erp-crm/
├── server/    # Express + MongoDB API
└── client/    # React (Vite) frontend
```

## Getting Started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env    # fill in MONGO_URI and JWT_SECRET
npm run dev              # starts on http://localhost:5000
```

Create the first Admin user:

```bash
node utils/seed.js
# creates admin@example.com / Admin@123
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:5000/api
npm run dev              # starts on http://localhost:5173
```

Log in with `admin@example.com` / `Admin@123`, then use `POST /api/auth/register`
(as Admin) to create Sales / Warehouse / Accounts users.

## API Overview

| Method | Endpoint                     | Access                          |
|--------|-------------------------------|----------------------------------|
| POST   | /api/auth/login               | Public                          |
| POST   | /api/auth/register            | Admin                           |
| GET    | /api/auth/me                  | Any logged-in user              |
| GET/POST | /api/customers               | Admin, Sales (write); +Accounts (read) |
| GET/PUT/DELETE | /api/customers/:id      | Admin, Sales (write); Admin (delete) |
| POST   | /api/customers/:id/notes      | Admin, Sales                    |
| GET/POST | /api/products                | Admin, Warehouse (write); all roles (read) |
| PUT/DELETE | /api/products/:id           | Admin, Warehouse (write); Admin (delete) |
| POST   | /api/stock/in, /api/stock/out | Admin, Warehouse                |
| GET    | /api/stock/history             | Admin, Warehouse, Accounts      |
| GET/POST | /api/challans                | All roles (read); Admin, Sales (create) |
| GET    | /api/challans/:id              | All roles                       |
| PUT    | /api/challans/:id/status        | Admin, Sales, Warehouse          |

## Business Logic Notes

- Challans are created in **Draft** status; a product snapshot (name, SKU, unit price)
  is stored on the challan at creation time so later product edits don't affect past challans.
- Stock is only deducted when a challan transitions to **Confirmed**, with a check that
  rejects the update if stock is insufficient for any line item.
- Low-stock products (stock ≤ minimumStock) are flagged on the Inventory page and counted
  on the Dashboard.

## Deployment

- **Frontend:** Vercel (or Netlify)
- **Backend:** Render (or Railway)
- **Database:** MongoDB Atlas

Set `CLIENT_URL` on the backend and `VITE_API_URL` on the frontend to match your deployed URLs.

## Note on the Original Assignment

If your assignment specifically requires PostgreSQL or MySQL, confirm with the
reviewer whether MongoDB is acceptable before submitting — this project uses
MongoDB/Mongoose instead of a relational database.
