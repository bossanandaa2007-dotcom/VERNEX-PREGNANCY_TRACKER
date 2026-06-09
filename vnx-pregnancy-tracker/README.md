# VNX Pregnancy Tracker

Full-stack pregnancy tracker app with a React/Vite frontend and Node/Express/MongoDB backend.

## Project Structure

```text
vnx-pregnancy-tracker/
├── frontend/
├── backend/
├── .gitignore
└── README.md
```

## Environment Setup

Create local `.env` files from each example file:

- `frontend/.env.example`
- `backend/.env.example`

Do not commit real `.env` files. Keep secrets, API keys, passwords, and database URLs out of the repository.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Build the frontend:

```bash
cd frontend && npm run build
```

## Backend

```bash
cd backend
npm install
npm start
```

Seed the first admin account after configuring backend environment variables:

```bash
cd backend
npm run seed:admin
```

## Checks

Frontend:

```bash
cd frontend
npm test
npm run build
npm run lint
```

Backend:

```bash
cd backend
npm test
```
