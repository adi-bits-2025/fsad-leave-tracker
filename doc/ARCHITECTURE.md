# Architecture Document — Employee Leave Management Portal

## 1. Problem Statement

Many organizations manage employee leave through informal channels like email, chat, or spreadsheets. This leads to delayed approvals, inaccurate leave balances, and lack of visibility for managers and HR. This portal provides a structured, role-based system for employees to apply for leave, managers to approve or reject requests, and HR to configure quotas and monitor organization-wide leave usage.

## 2. Tech Stack

| Layer      | Technology               |
|------------|--------------------------|
| Frontend   | React 19 + Vite 8        |
| Backend    | Python 3.13 + FastAPI    |
| Database   | SQLite (file-based)      |
| HTTP Client| Axios                    |
| Routing    | React Router DOM v7      |
| ORM        | SQLAlchemy               |
| Validation | Pydantic                 |

## 3. High-Level Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Browser (React SPA)               │
│  Login │ Dashboard │ Apply Leave │ Requests │ Quotas │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP (REST)
                       │ /api/*
                       ▼
┌──────────────────────────────────────────────────────┐
│              Vite Dev Server (port 5173)             │
│              Proxies /api → backend:8000             │
└──────────────────────┬───────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────┐
│             FastAPI Backend (port 8000)              │
│  ┌──────────┐ ┌────────────┐ ┌───────────────────┐  │
│  │ Auth API │ │ Leave APIs │ │ Dashboard API     │  │
│  └──────────┘ └────────────┘ └───────────────────┘  │
│  ┌──────────────────────────────────────────────┐   │
│  │ Core: Auth deps, Config, DB session          │   │
│  └──────────────────────────────────────────────┘   │
└──────────────────────┬───────────────────────────────┘
                       │ SQLAlchemy ORM
                       ▼
              ┌─────────────────┐
              │   SQLite DB     │
              │   db/app.db     │
              └─────────────────┘
```

## 4. Backend — Layered Organization

```
backend/app/
├── main.py              # FastAPI app, CORS, router registration
├── core/
│   ├── config.py        # Settings from .env (DATABASE_URL)
│   ├── database.py      # Engine, SessionLocal, Base, get_db
│   └── auth.py          # Password hashing, token generation, role guards
├── models/
│   ├── user.py          # User model (id, name, email, role, department, manager_id)
│   ├── session_token.py # Token-based session model
│   ├── leave_quota.py   # Annual leave quota per employee
│   └── leave_request.py # Leave request with status lifecycle
├── schemas/
│   ├── auth.py          # SignupRequest, LoginRequest, LoginResponse, UserOut
│   ├── leave_quota.py   # LeaveQuotaSet, LeaveQuotaOut, LeaveQuotaBulkSet
│   ├── leave_request.py # LeaveRequestCreate, LeaveRequestOut, LeaveReviewRequest
│   └── dashboard.py     # DashboardStats, EmployeeBalance, DepartmentSummary
└── api/
    ├── auth.py          # /api/auth/* (signup, login, logout, me)
    ├── users.py         # /api/users/* (list, get by id)
    ├── leave_quotas.py  # /api/leave-quotas/* (set, bulk, list, my)
    ├── leave_requests.py# /api/leave-requests/* (create, list, approve, reject, cancel)
    └── dashboard.py     # /api/dashboard/* (stats, balances, dept summary)
```

## 5. Data Model (DB Schema)

### users
| Column        | Type     | Constraints              |
|---------------|----------|--------------------------|
| id            | INTEGER  | PK, auto-increment       |
| name          | TEXT     | NOT NULL                 |
| email         | TEXT     | UNIQUE, NOT NULL         |
| password_hash | TEXT     | NOT NULL                 |
| role          | TEXT     | NOT NULL (employee/manager/hr) |
| department    | TEXT     | nullable                 |
| manager_id    | INTEGER  | FK → users.id, nullable  |
| created_at    | DATETIME | default: UTC now         |

### session_tokens
| Column  | Type    | Constraints            |
|---------|---------|------------------------|
| id      | INTEGER | PK                     |
| token   | TEXT    | UNIQUE, NOT NULL       |
| user_id | INTEGER | FK → users.id          |

### leave_quotas
| Column      | Type    | Constraints                       |
|-------------|---------|-----------------------------------|
| id          | INTEGER | PK                                |
| employee_id | INTEGER | FK → users.id                     |
| year        | INTEGER | NOT NULL                          |
| total_quota | INTEGER | NOT NULL, default 20              |
| used_quota  | INTEGER | NOT NULL, default 0               |
| UNIQUE      |         | (employee_id, year)               |

### leave_requests
| Column      | Type     | Constraints                          |
|-------------|----------|--------------------------------------|
| id          | INTEGER  | PK                                   |
| employee_id | INTEGER  | FK → users.id                        |
| start_date  | DATE     | NOT NULL                             |
| end_date    | DATE     | NOT NULL                             |
| total_days  | INTEGER  | NOT NULL                             |
| reason      | TEXT     | nullable                             |
| status      | TEXT     | NOT NULL (pending/approved/rejected/cancelled) |
| reviewed_by | INTEGER  | FK → users.id, nullable              |
| reviewed_at | DATETIME | nullable                             |
| review_note | TEXT     | nullable                             |
| created_at  | DATETIME | default: UTC now                     |

## 6. Frontend — Component Hierarchy

```
<BrowserRouter>
  <AuthProvider>
    <Routes>
      ├── /login           → <Login />
      └── <ProtectedRoute> → <Layout> (sidebar + <Outlet>)
          ├── /             → <DashboardRedirect>
          │                   ├── Employee → <EmployeeDashboard />
          │                   ├── Manager  → <ManagerDashboard />
          │                   └── HR       → <HRDashboard />
          ├── /apply-leave        → <ApplyLeave />
          ├── /my-requests        → <MyRequests />
          ├── /pending-requests   → <PendingRequests />   [manager, hr]
          ├── /team-requests      → <TeamRequests />      [manager, hr]
          ├── /manage-quotas      → <ManageQuotas />      [hr]
          └── /all-requests       → <AllRequests />        [hr]
    </Routes>
  </AuthProvider>
</BrowserRouter>
```

## 7. Access Control

| Role     | Can access                                                        |
|----------|-------------------------------------------------------------------|
| Employee | Own dashboard, apply leave, view own requests, cancel own request |
| Manager  | Team dashboard, pending requests (approve/reject), team requests, own leave |
| HR       | Org dashboard, manage quotas, all requests (approve/reject), own leave |

## 8. Key Business Rules

1. Employee cannot request more leave days than remaining balance.
2. `end_date` must be ≥ `start_date`; past-date applications are blocked.
3. Overlapping approved or pending leaves for the same employee are rejected (HTTP 409).
4. On approval, `used_quota` is incremented; on cancellation of approved leave, it is decremented.
5. Managers can only review requests from their direct reports (`manager_id` match).

## 9. Assumptions

- Single leave type (general leave); no distinction between sick/casual/earned.
- No carry-forward or encashment of unused quota.
- No multi-level approval chain; single manager approval is sufficient.
- Holiday calendar is not maintained; all days between start and end are counted.
- SQLite is used for simplicity; production would use PostgreSQL or similar.
