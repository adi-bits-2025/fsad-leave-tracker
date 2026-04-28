# API Documentation — Employee Leave Management Portal

Base URL: `http://127.0.0.1:8000`  
Interactive Swagger UI: `http://127.0.0.1:8000/docs`

All protected endpoints require header: `Authorization: Bearer <token>`

---

## 1. Authentication

### POST /api/auth/signup
Create a new user account.

**Request Body:**
```json
{
  "name": "Alice",
  "email": "alice@company.com",
  "password": "emp123",
  "role": "employee",
  "department": "Engineering",
  "manager_id": 2
}
```
**Responses:** `201 Created` — returns UserOut | `409` — email already registered | `400` — invalid role

---

### POST /api/auth/login
Authenticate and receive a session token.

**Request Body:**
```json
{
  "email": "alice@company.com",
  "password": "emp123"
}
```
**Response (200):**
```json
{
  "token": "abc123...",
  "user": {
    "id": 4,
    "name": "Alice Employee",
    "email": "alice@company.com",
    "role": "employee",
    "department": "Engineering",
    "manager_id": 2,
    "created_at": "2026-04-28T10:16:58"
  }
}
```
**Errors:** `401` — invalid email or password

---

### POST /api/auth/logout
Invalidate the current user's session tokens.

**Auth:** Required  
**Response:** `204 No Content`

---

### GET /api/auth/me
Return the currently authenticated user's profile.

**Auth:** Required  
**Response:** `200` — UserOut object

---

## 2. Users

### GET /api/users
List users. Managers see only their team; HR sees all.

**Auth:** Manager or HR  
**Query Params:** `role` (optional), `department` (optional)  
**Response:** `200` — array of UserOut

---

### GET /api/users/{user_id}
Get a single user by ID.

**Auth:** Manager or HR  
**Errors:** `404` — not found | `403` — manager trying to view non-team member

---

## 3. Leave Quotas

### POST /api/leave-quotas
Set or update leave quota for a specific employee and year.

**Auth:** HR only  
**Request Body:**
```json
{
  "employee_id": 4,
  "year": 2026,
  "total_quota": 20
}
```
**Response:** `201` — LeaveQuotaOut (creates or updates if already exists)  
**Errors:** `404` — employee not found

---

### POST /api/leave-quotas/bulk
Set the same quota for all employees with role "employee" for a given year.

**Auth:** HR only  
**Request Body:**
```json
{
  "year": 2026,
  "total_quota": 20
}
```
**Response:** `200` — `{"updated": 3}`

---

### GET /api/leave-quotas
List quotas. Managers see only their team; HR sees all.

**Auth:** Manager or HR  
**Query Params:** `year` (optional), `employee_id` (optional)  
**Response:** `200` — array of LeaveQuotaOut

---

### GET /api/leave-quotas/me
Get the current user's own leave quotas (all years).

**Auth:** Any authenticated user  
**Response:** `200` — array of LeaveQuotaOut

---

## 4. Leave Requests

### POST /api/leave-requests
Submit a new leave request.

**Auth:** Any authenticated user  
**Request Body:**
```json
{
  "start_date": "2026-06-01",
  "end_date": "2026-06-03",
  "reason": "Family event"
}
```
**Validations:**
- `end_date >= start_date`
- `start_date >= today` (no past dates)
- Requested days ≤ remaining leave balance
- No overlapping pending/approved leave for this employee

**Response:** `201` — LeaveRequestOut  
**Errors:** `400` — validation failure | `409` — overlapping leave exists

---

### GET /api/leave-requests/me
List the current user's own leave requests.

**Auth:** Any authenticated user  
**Query Params:** `status_filter` (optional: pending | approved | rejected | cancelled)  
**Response:** `200` — array of LeaveRequestOut, ordered by created_at desc

---

### GET /api/leave-requests
List leave requests. Managers see only their team; HR sees all.

**Auth:** Manager or HR  
**Query Params:** `status_filter` (optional), `employee_id` (optional)  
**Response:** `200` — array of LeaveRequestOut

---

### POST /api/leave-requests/{request_id}/approve
Approve a pending leave request. Deducts leave balance.

**Auth:** Manager or HR  
**Request Body:**
```json
{
  "review_note": "Approved, enjoy!"
}
```
**Response:** `200` — LeaveRequestOut with status "approved"  
**Errors:** `400` — not pending or insufficient balance | `403` — not team member | `404` — not found

---

### POST /api/leave-requests/{request_id}/reject
Reject a pending leave request. No balance change.

**Auth:** Manager or HR  
**Request Body:**
```json
{
  "review_note": "Team is short-staffed this week"
}
```
**Response:** `200` — LeaveRequestOut with status "rejected"  
**Errors:** `400` — not pending | `403` — not team member | `404` — not found

---

### POST /api/leave-requests/{request_id}/cancel
Cancel own leave request. If the request was approved, leave balance is restored.

**Auth:** Owner of the request  
**Response:** `200` — LeaveRequestOut with status "cancelled"  
**Errors:** `400` — already rejected/cancelled | `403` — not your request | `404` — not found

---

## 5. Dashboard

### GET /api/dashboard/stats
Get summary counts. Managers see team only; HR sees org-wide.

**Auth:** Manager or HR  
**Response (200):**
```json
{
  "total_employees": 3,
  "pending_requests": 1,
  "approved_requests": 5,
  "rejected_requests": 2
}
```

---

### GET /api/dashboard/balances
Get employee leave balances. Managers see team only; HR sees all.

**Auth:** Manager or HR  
**Query Params:** `year` (optional, defaults to current year)  
**Response:** `200` — array of EmployeeBalance

---

### GET /api/dashboard/department-summary
Get department-level leave usage summary.

**Auth:** HR only  
**Query Params:** `year` (optional)  
**Response (200):**
```json
[
  {
    "department": "Engineering",
    "total_leaves_used": 6,
    "employee_count": 2
  }
]
```

---

## 6. Health Check

### GET /api/health
**Response:** `{"status": "ok"}`

---

## 7. Error Response Format

All error responses follow FastAPI's default format:
```json
{
  "detail": "Error message describing what went wrong"
}
```

Common HTTP status codes used:
| Code | Meaning                    |
|------|----------------------------|
| 400  | Validation / business rule |
| 401  | Unauthorized (bad/missing token) |
| 403  | Forbidden (insufficient role) |
| 404  | Resource not found         |
| 409  | Conflict (duplicate/overlap) |
| 422  | Request body validation error |
