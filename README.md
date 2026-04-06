# Microservice Wallet System

This project is a monorepo containing two backend microservices built with Express, Prisma, PostgreSQL, and gRPC. It was constructed to satisfy the Backend Engineer Technical Assessment.

## Technologies Used
- Node.js & Express
- Prisma (ORM)
- PostgreSQL
- gRPC (Protocol Buffers)
- npm Workspaces (Monorepo)

## Project Structure
```
backend-assessment/
├── apps/
│   ├── user-service/     # Express API (Port 3001) + gRPC Server (Port 50051)
│   └── wallet-service/   # Express API (Port 3002) + gRPC Server (Port 50052)
├── packages/
│   ├── proto/            # .proto files & loader
│   └── db/               # Prisma schema & generated client
└── package.json
```

## Setup Instructions

### 1. Database Setup
Make sure you have PostgreSQL 18 running.
1. Create a database called `wallet_db`.
2. Update the `DATABASE_URL` in `packages/db/.env` with your actual Postgres credentials. 
```env
# default example:
DATABASE_URL="postgres://postgres:postgres@localhost:5432/wallet_db"
```

### 2. Install Dependencies
Run this in the root directory (`backend-assessment`):
```bash
npm install
```

### 3. Run Prisma Migrations
Generate the Prisma Client and run the database migrations to create tables:
```bash
cd packages/db
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Run the Services
Return to the root directory and start both services:
```bash
npm run dev
```
- User Service UI runs on `http://localhost:3001`
- Wallet Service UI runs on `http://localhost:3002`

---

## API Testing (cURL Examples)

Here are examples showing how to interact with the Express APIs which trigger the internal gRPC calls and Prisma Transactions.

### 1. Create a User (Also automatically creates a wallet via gRPC)
```bash
curl -X POST http://localhost:3001/users \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com", "name":"John Doe"}'
```

### 2. Get the User
```bash
# Replace id with the user's ID
curl http://localhost:3001/users/USER_ID
```

### 3. Create a Wallet manually
Note: The wallet service will execute a gRPC call to `user-service` to verify the user actually exists before creating this wallet.
```bash
curl -X POST http://localhost:3002/wallets \
     -H "Content-Type: application/json" \
     -d '{"userId":"USER_ID"}'
```

### 4. Get a Wallet
```bash
# Replace id with the wallet's ID
curl http://localhost:3002/wallets/WALLET_ID
```

### 5. Credit Wallet
```bash
curl -X POST http://localhost:3002/wallets/WALLET_ID/credit \
     -H "Content-Type: application/json" \
     -d '{"amount": 100}'
```

### 6. Debit Wallet (Uses Prisma `$transaction` internally)
```bash
curl -X POST http://localhost:3002/wallets/WALLET_ID/debit \
     -H "Content-Type: application/json" \
     -d '{"amount": 50}'
```

## Bonus Implementation Details
1. **Transactions**: The `/debit` endpoint uses Prisma `$transaction` to ensure balances do not accidentally go below zero if multiple requests try to debit the same wallet concurrently.
2. **Validation**: We used `Joi` (common for Express) for input validation. It guarantees that emails are emails, amounts are positive, etc.
3. **Error Handling**: Implemented uniform exception handling. If a target entity doesn't exist, appropriate 404s or 400s (for Insufficient balances) are thrown via gRPC mapped codes and Express responses.
4. **Structured Logging**: Added `pino` and `pino-http` to generate standard, predictable JSON logs for each request and specific workflows.
