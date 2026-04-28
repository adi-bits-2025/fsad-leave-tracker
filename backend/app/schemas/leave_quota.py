from pydantic import BaseModel
from typing import Optional


class LeaveQuotaSet(BaseModel):
    employee_id: int
    year: int
    total_quota: int


class LeaveQuotaOut(BaseModel):
    id: int
    employee_id: int
    year: int
    total_quota: int
    used_quota: int
    remaining_quota: int
    employee_name: Optional[str] = None

    class Config:
        from_attributes = True


class LeaveQuotaBulkSet(BaseModel):
    year: int
    total_quota: int
