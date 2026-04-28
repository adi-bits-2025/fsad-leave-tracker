from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.core.database import get_db
from app.core.auth import require_role
from app.models.user import User
from app.models.leave_quota import LeaveQuota
from app.schemas.leave_quota import LeaveQuotaSet, LeaveQuotaOut, LeaveQuotaBulkSet

router = APIRouter(prefix="/api/leave-quotas", tags=["leave-quotas"])


@router.post("", response_model=LeaveQuotaOut, status_code=status.HTTP_201_CREATED)
def set_quota(
    body: LeaveQuotaSet,
    current_user: User = Depends(require_role("hr")),
    db: Session = Depends(get_db),
):
    employee = db.query(User).filter(User.id == body.employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    existing = (
        db.query(LeaveQuota)
        .filter(LeaveQuota.employee_id == body.employee_id, LeaveQuota.year == body.year)
        .first()
    )

    if existing:
        existing.total_quota = body.total_quota
        db.commit()
        db.refresh(existing)
        return _to_out(existing, employee.name)

    quota = LeaveQuota(
        employee_id=body.employee_id,
        year=body.year,
        total_quota=body.total_quota,
    )
    db.add(quota)
    db.commit()
    db.refresh(quota)
    return _to_out(quota, employee.name)


@router.post("/bulk", response_model=dict)
def set_quota_bulk(
    body: LeaveQuotaBulkSet,
    current_user: User = Depends(require_role("hr")),
    db: Session = Depends(get_db),
):
    """Set the same quota for all employees for a given year."""
    employees = db.query(User).filter(User.role == "employee").all()
    count = 0
    for emp in employees:
        existing = (
            db.query(LeaveQuota)
            .filter(LeaveQuota.employee_id == emp.id, LeaveQuota.year == body.year)
            .first()
        )
        if existing:
            existing.total_quota = body.total_quota
        else:
            db.add(LeaveQuota(employee_id=emp.id, year=body.year, total_quota=body.total_quota))
        count += 1
    db.commit()
    return {"updated": count}


@router.get("", response_model=List[LeaveQuotaOut])
def list_quotas(
    year: int = None,
    employee_id: int = None,
    current_user: User = Depends(require_role("hr", "manager")),
    db: Session = Depends(get_db),
):
    query = db.query(LeaveQuota).join(User, LeaveQuota.employee_id == User.id)
    if year:
        query = query.filter(LeaveQuota.year == year)
    if employee_id:
        query = query.filter(LeaveQuota.employee_id == employee_id)
    if current_user.role == "manager":
        query = query.filter(User.manager_id == current_user.id)

    quotas = query.all()
    results = []
    for q in quotas:
        results.append(_to_out(q, q.employee.name))
    return results


@router.get("/me", response_model=List[LeaveQuotaOut])
def my_quotas(
    current_user: User = Depends(require_role("employee", "manager", "hr")),
    db: Session = Depends(get_db),
):
    quotas = db.query(LeaveQuota).filter(LeaveQuota.employee_id == current_user.id).all()
    return [_to_out(q, current_user.name) for q in quotas]


def _to_out(quota: LeaveQuota, employee_name: str) -> LeaveQuotaOut:
    return LeaveQuotaOut(
        id=quota.id,
        employee_id=quota.employee_id,
        year=quota.year,
        total_quota=quota.total_quota,
        used_quota=quota.used_quota,
        remaining_quota=quota.remaining_quota,
        employee_name=employee_name,
    )
