# Employee Leave Management Portal

A full-stack web application for managing employee leave requests, approvals, and quotas.

## Problem Statement

Many organizations handle employee leave through email or chat, leading to delayed approvals, inaccurate leave balances, and poor visibility. This portal lets employees apply for leave, managers approve or reject requests, and HR configure quotas and monitor organization-wide usage.

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** FastAPI (Python)
- **Database:** SQLite (file-based, no Docker required)

## Project Structure

- `frontend/` — React app
- `backend/` — FastAPI app
- `db/` — SQLite database file
- `doc/` — API docs, architecture, AI usage log

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python seed.py            # Create demo users and quotas
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Demo Accounts (after seeding)

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| HR       | hr@company.com         | hr123       |
| Manager  | manager1@company.com   | manager123  |
| Manager  | manager2@company.com   | manager123  |
| Employee | alice@company.com      | emp123      |
| Employee | bob@company.com        | emp123      |
| Employee | charlie@company.com    | emp123      |
