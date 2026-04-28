from pydantic import BaseModel
from typing import List, Optional


class DashboardStats(BaseModel):
    total_employees: int
    pending_requests: int
    approved_requests: int
    rejected_requests: int


class EmployeeBalance(BaseModel):
    employee_id: int
    employee_name: str
    department: Optional[str]
    total_quota: int
    used_quota: int
    remaining_quota: int


class DepartmentSummary(BaseModel):
    department: str
    total_leaves_used: int
    employee_count: int
