# QuickMart IOMS – Inventory & Order Management System

**QuickMart IOMS** is a modern, full-stack web application built for small retail stores like QuickMart to efficiently manage inventory and orders.

It allows staff to:

- Log in securely
- View real-time dashboard stats (total products, low stock alerts, inventory value)
- Manage products (add, edit, delete) with automatic low-stock status
- Create sell & purchase orders with automatic stock updates (quantity & status)
- View order history and details

The system prevents overselling, ensures data consistency with transactions, and provides a clean, responsive UI.

## Features

- Secure staff authentication (staff_id + password)
- Dashboard with key metrics (total products, low stock count, total inventory value, recent orders)
- CRUD operations for products (name, category, price, quantity, auto status: normal/low_stock)
- Create sell/purchase orders with multiple items
- Automatic stock adjustment & status update on order creation
- Transactional safety (Prisma + PostgreSQL)
- Responsive UI with shadcn/ui & Tailwind CSS
- Protected routes with session management

## Tech Stack

- **Framework**: Next.js 15+ (App Router, Server Actions)
- **Language**: TypeScript
- **Database**: PostgreSQL + Prisma ORM (v7+ with @prisma/adapter-pg)
- **Styling**: Tailwind CSS v3 + shadcn/ui components
- **Authentication**: Custom credentials-based with bcrypt & HTTP-only cookies
- **Deployment-ready**: Vercel compatible

## Prerequisites

Before you start, make sure you have:

- **Node.js** ≥ 18.17.0 (recommended: latest LTS – v20 or v22)
- **npm** ≥ 9 (comes with Node.js)
- **PostgreSQL** server running locally (or use Docker/Neon/Supabase)
  - Recommended: PostgreSQL 16+
- **Git** (to clone the repo)
- A code editor (VS Code recommended)

## Local Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/MuhamedAly7/quickmart-inventory-management.git
cd quickmart-ioms
```

### 2. install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/quickmart?schema=public"
# Replace with your PostgreSQL credentials & database name
# Example local: postgresql://postgres:postgres@localhost:5432/quickmart
```

### 4. Set up the database

```bash
macOS: (Homebrew): brew services start postgresql
Linux: sudo systemctl start postgresql
Windows: start via Services app or installer
```

### 4. create database

```bash
createdb quickmart
```

### 5. Initialize Prisma & apply schema:

```bash
npx prisma generate
npx prisma db push
```

### 6. Seed initial data (admin user)

```bash
npx tsx prisma/seed.ts
```

### 7. Run the development server

```bash
npm run dev
```

### 8. Open http://localhost:3000 in your browser
