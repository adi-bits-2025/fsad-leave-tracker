from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime
from app.core.database import get_db
from app.core.auth import require_role
from app.models.user import User
from app.models.leave_request import LeaveRequest
from app.models.leave_quota import LeaveQuota
from app.schemas.dashboard import DashboardStats, EmployeeBalance, DepartmentSummary

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_stats(
    current_user: User = Depends(require_role("manager", "hr")),
    db: Session = Depends(get_db),
):
    if current_user.role == "hr":
        total_emp = db.query(User).filter(User.role == "employee").count()
        base_query = db.query(LeaveRequest)
    else:
        # Manager: only their team
        total_emp = db.query(User).filter(User.manager_id == current_user.id).count()
        team_ids = [u.id for u in db.query(User).filter(User.manager_id == current_user.id).all()]
        base_query = db.query(LeaveRequest).filter(LeaveRequest.employee_id.in_(team_ids))

    pending = base_query.filter(LeaveRequest.status == "pending").count()
    approved = base_query.filter(LeaveRequest.status == "approved").count()
    rejected = base_query.filter(LeaveRequest.status == "rejected").count()

    return DashboardStats(
        total_employees=total_emp,
        pending_requests=pending,
        approved_requests=approved,
        rejected_requests=rejected,
    )


@router.get("/balances", response_model=List[EmployeeBalance])
def get_balances(
    year: int = None,
    current_user: User = Depends(require_role("manager", "hr")),
    db: Session = Depends(get_db),
):
    if year is None:
        year = datetime.now().year

    query = db.query(LeaveQuota).join(User, LeaveQuota.employee_id == User.id).filter(LeaveQuota.year == year)

    if current_user.role == "manager":
        query = query.filter(User.manager_id == current_user.id)

    quotas = query.all()
    results = []
    for q in quotas:
        results.append(
            EmployeeBalance(
                employee_id=q.employee_id,
                employee_name=q.employee.name,
                department=q.employee.department,
                total_quota=q.total_quota,
                used_quota=q.used_quota,
                remaining_quota=q.remaining_quota,
            )
        )
    return results


@router.get("/department-summary", response_model=List[DepartmentSummary])
def department_summary(
    year: int = None,
    current_user: User = Depends(require_role("hr")),
    db: Session = Depends(get_db),
):
    if year is None:
        year = datetime.now().year

    results = (
        db.query(
            User.department,
            func.coalesce(func.sum(LeaveQuota.used_quota), 0).label("total_used"),
            func.count(func.distinct(User.id)).label("emp_count"),
        )
        .outerjoin(LeaveQuota, (LeaveQuota.employee_id == User.id) & (LeaveQuota.year == year))
        .filter(User.role == "employee", User.department.isnot(None))
        .group_by(User.department)
        .all()
    )

    return [
        DepartmentSummary(
            department=r.department or "Unassigned",
            total_leaves_used=r.total_used,
            employee_count=r.emp_count,
        )
        for r in results
    ]
