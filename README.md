# RateStore — Full Stack Intern Coding Challenge

A full-stack store rating platform with role-based access control, built with **NestJS**, **PostgreSQL**, and **React + Vite + TypeScript**.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Backend    | NestJS (Node.js framework), REST API, JWT Auth  |
| Database   | PostgreSQL via TypeORM                          |
| Frontend   | React 18 + Vite + TypeScript + Tailwind CSS v4  |
| Auth       | JWT Bearer tokens, bcrypt password hashing      |

---

## Project Structure

```
store-rating-app/
├── backend/          # NestJS API
│   └── src/
│       ├── auth/         # JWT auth, guards, strategy
│       ├── users/        # User CRUD, admin management
│       ├── stores/       # Store management & owner dashboard
│       ├── ratings/      # Rating submit & update
│       └── admin/        # Admin dashboard stats
└── frontend/         # React + Vite + TypeScript
    └── src/
        ├── api/          # Axios API client
        ├── components/   # Layout, StarRating, ProtectedRoute
        ├── context/      # AuthContext (JWT + user state)
        └── pages/
            ├── auth/     # Login, Register
            ├── admin/    # Dashboard, Users, Stores, Add forms
            ├── user/     # Store browse + rating
            └── owner/    # Owner dashboard
```

---

## Database Schema

### `users`
| Column    | Type       | Notes                            |
|-----------|------------|----------------------------------|
| id        | int PK     | Auto-increment                   |
| name      | varchar(60)| Min 20, Max 60 chars             |
| email     | varchar    | Unique                           |
| password  | varchar    | bcrypt hashed                    |
| address   | varchar(400)|                                 |
| role      | enum       | `admin`, `normal`, `store_owner` |

### `stores`
| Column   | Type       | Notes             |
|----------|------------|-------------------|
| id       | int PK     |                   |
| name     | varchar(60)|                   |
| email    | varchar    | Unique            |
| address  | varchar(400)|                  |
| ownerId  | int FK     | → users.id        |

### `ratings`
| Column  | Type   | Notes                         |
|---------|--------|-------------------------------|
| id      | int PK |                               |
| value   | int    | 1–5                           |
| userId  | int FK | → users.id                    |
| storeId | int FK | → stores.id                   |
| UNIQUE  |        | (userId, storeId) — one rating per user per store |

---

## User Roles & Features

### System Administrator
- Dashboard: total users, stores, ratings (by sub-role)
- Add users (any role) and stores
- View/filter/sort all users and stores
- View individual user details (with store name for store owners)

### Normal User
- Self-registration via signup page
- Browse all stores with search by name/address
- See overall rating + their own submitted rating per store
- Submit or update a rating (1–5 stars)
- Change password

### Store Owner
- View their store's average rating
- See list of users who rated them with individual scores
- Change password

---

## Form Validations

| Field    | Rule                                                                  |
|----------|-----------------------------------------------------------------------|
| Name     | Min 20 chars, Max 60 chars                                            |
| Address  | Max 400 chars                                                         |
| Password | 8–16 chars, ≥1 uppercase letter, ≥1 special character                 |
| Email    | Standard email format                                                 |
| Rating   | Integer 1–5                                                           |

Validation is enforced on **both** frontend (real-time) and backend (`class-validator`).

---

## Setup & Running

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally

### 1. Database Setup

```sql
CREATE DATABASE store_rating_db;
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials
npm install
npm run start:dev
```

Backend runs on `http://localhost:3001`.

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:3001/api
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## API Endpoints

### Auth (public)
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| POST   | /api/auth/register    | Normal user signup   |
| POST   | /api/auth/login       | Login (all roles)    |
| PATCH  | /api/auth/update-password | Change password (JWT required) |

### Admin Dashboard
| Method | Endpoint            | Role  |
|--------|---------------------|-------|
| GET    | /api/admin/dashboard| admin |

### Users (Admin only)
| Method | Endpoint        | Description          |
|--------|-----------------|----------------------|
| POST   | /api/users      | Create any user      |
| GET    | /api/users      | List with filters    |
| GET    | /api/users/:id  | User detail          |

### Stores
| Method | Endpoint                    | Role         |
|--------|-----------------------------|--------------|
| POST   | /api/stores                 | admin        |
| GET    | /api/stores                 | all roles    |
| GET    | /api/stores/:id             | all roles    |
| GET    | /api/stores/owner-dashboard | store_owner  |

### Ratings
| Method | Endpoint        | Role   |
|--------|-----------------|--------|
| POST   | /api/ratings    | normal |
| PATCH  | /api/ratings/:id| normal |

---

## First-time Admin Setup

Since admins cannot self-register, seed your first admin directly in the DB or via psql after the server runs (TypeORM will auto-create tables with `synchronize: true`):

```sql
-- Get the bcrypt hash of 'Admin@123!' first (run: node -e "const b=require('bcryptjs');b.hash('Admin@123!',10).then(console.log)")
INSERT INTO users (name, email, password, address, role)
VALUES (
  'System Administrator User',
  'admin@ratestore.com',
  '<bcrypt_hash_here>',
  '123 Admin HQ, Bengaluru, Karnataka',
  'admin'
);
```

Or use this one-liner to hash a password:
```bash
node -e "const b=require('bcryptjs'); b.hash('Admin@1!', 10).then(h => console.log(h))"
```

---

## Best Practices Applied

- **Security**: Passwords bcrypt-hashed (salt 10), JWT auth, role guards on every protected route
- **Validation**: `class-validator` DTOs on backend; real-time form validation on frontend
- **TypeORM**: Proper entity design with foreign keys, unique constraints, enum types
- **One rating per user per store**: Enforced via `@Unique` constraint on `(userId, storeId)`
- **Sorting**: All list endpoints support `sortBy` + `sortOrder` query params
- **Filtering**: Name, email, address, role filters with `ILIKE` (case-insensitive)
- **Error handling**: Global `ValidationPipe`, proper HTTP exceptions
- **Code structure**: NestJS modules, controllers, services, DTOs cleanly separated

---

## Environment Variables

### Backend (`.env`)
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=yourpassword
DB_NAME=store_rating_db
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
PORT=3001
```

### Frontend (`.env`)
```
VITE_API_URL=http://localhost:3001/api
```
