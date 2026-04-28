from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from datetime import datetime, date, timezone
from app.core.database import get_db
from app.core.auth import get_current_user, require_role
from app.models.user import User
from app.models.leave_request import LeaveRequest
from app.models.leave_quota import LeaveQuota
from app.schemas.leave_request import LeaveRequestCreate, LeaveRequestOut, LeaveReviewRequest

router = APIRouter(prefix="/api/leave-requests", tags=["leave-requests"])


def _enrich(req: LeaveRequest, db: Session) -> LeaveRequestOut:
    employee = db.query(User).filter(User.id == req.employee_id).first()
    reviewer = db.query(User).filter(User.id == req.reviewed_by).first() if req.reviewed_by else None
    return LeaveRequestOut(
        id=req.id,
        employee_id=req.employee_id,
        start_date=req.start_date,
        end_date=req.end_date,
        total_days=req.total_days,
        reason=req.reason,
        status=req.status,
        reviewed_by=req.reviewed_by,
        reviewed_at=req.reviewed_at,
        review_note=req.review_note,
        created_at=req.created_at,
        employee_name=employee.name if employee else None,
        reviewer_name=reviewer.name if reviewer else None,
    )


@router.post("", response_model=LeaveRequestOut, status_code=status.HTTP_201_CREATED)
def create_leave_request(
    body: LeaveRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today = date.today()
    if body.start_date < today:
        raise HTTPException(status_code=400, detail="Cannot apply for past dates")

    total_days = (body.end_date - body.start_date).days + 1
    year = body.start_date.year

    # Check leave balance
    quota = (
        db.query(LeaveQuota)
        .filter(LeaveQuota.employee_id == current_user.id, LeaveQuota.year == year)
        .first()
    )
    if not quota:
        raise HTTPException(status_code=400, detail=f"No leave quota set for year {year}")

    if total_days > quota.remaining_quota:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient leave balance. Remaining: {quota.remaining_quota}, Requested: {total_days}",
        )

    # Check overlapping approved or pending leaves
    overlap = (
        db.query(LeaveRequest)
        .filter(
            LeaveRequest.employee_id == current_user.id,
            LeaveRequest.status.in_(["pending", "approved"]),
            LeaveRequest.start_date <= body.end_date,
            LeaveRequest.end_date >= body.start_date,
        )
        .first()
    )
    if overlap:
        raise HTTPException(
            status_code=409,
            detail="Overlapping leave request already exists",
        )

    leave_req = LeaveRequest(
        employee_id=current_user.id,
        start_date=body.start_date,
        end_date=body.end_date,
        total_days=total_days,
        reason=body.reason,
    )
    db.add(leave_req)
    db.commit()
    db.refresh(leave_req)
    return _enrich(leave_req, db)


@router.get("/me", response_model=List[LeaveRequestOut])
def my_requests(
    status_filter: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(LeaveRequest).filter(LeaveRequest.employee_id == current_user.id)
    if status_filter:
        query = query.filter(LeaveRequest.status == status_filter)
    requests = query.order_by(LeaveRequest.created_at.desc()).all()
    return [_enrich(r, db) for r in requests]


@router.get("", response_model=List[LeaveRequestOut])
def list_requests(
    status_filter: Optional[str] = Query(None),
    employee_id: Optional[int] = Query(None),
    current_user: User = Depends(require_role("manager", "hr")),
    db: Session = Depends(get_db),
):
    query = db.query(LeaveRequest).join(User, LeaveRequest.employee_id == User.id)

    if current_user.role == "manager":
        query = query.filter(User.manager_id == current_user.id)

    if status_filter:
        query = query.filter(LeaveRequest.status == status_filter)
    if employee_id:
        query = query.filter(LeaveRequest.employee_id == employee_id)

    requests = query.order_by(LeaveRequest.created_at.desc()).all()
    return [_enrich(r, db) for r in requests]


@router.post("/{request_id}/approve", response_model=LeaveRequestOut)
def approve_request(
    request_id: int,
    body: LeaveReviewRequest,
    current_user: User = Depends(require_role("manager", "hr")),
    db: Session = Depends(get_db),
):
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    if leave_req.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending requests can be approved")

    # Manager can only approve their team's requests
    if current_user.role == "manager":
        employee = db.query(User).filter(User.id == leave_req.employee_id).first()
        if employee.manager_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not your team member")

    # Deduct quota
    year = leave_req.start_date.year
    quota = (
        db.query(LeaveQuota)
        .filter(LeaveQuota.employee_id == leave_req.employee_id, LeaveQuota.year == year)
        .first()
    )
    if not quota or leave_req.total_days > quota.remaining_quota:
        raise HTTPException(status_code=400, detail="Insufficient leave balance")

    quota.used_quota += leave_req.total_days
    leave_req.status = "approved"
    leave_req.reviewed_by = current_user.id
    leave_req.reviewed_at = datetime.now(timezone.utc)
    leave_req.review_note = body.review_note
    db.commit()
    db.refresh(leave_req)
    return _enrich(leave_req, db)


@router.post("/{request_id}/reject", response_model=LeaveRequestOut)
def reject_request(
    request_id: int,
    body: LeaveReviewRequest,
    current_user: User = Depends(require_role("manager", "hr")),
    db: Session = Depends(get_db),
):
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    if leave_req.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending requests can be rejected")

    if current_user.role == "manager":
        employee = db.query(User).filter(User.id == leave_req.employee_id).first()
        if employee.manager_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not your team member")

    leave_req.status = "rejected"
    leave_req.reviewed_by = current_user.id
    leave_req.reviewed_at = datetime.now(timezone.utc)
    leave_req.review_note = body.review_note
    db.commit()
    db.refresh(leave_req)
    return _enrich(leave_req, db)


@router.post("/{request_id}/cancel", response_model=LeaveRequestOut)
def cancel_request(
    request_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    leave_req = db.query(LeaveRequest).filter(LeaveRequest.id == request_id).first()
    if not leave_req:
        raise HTTPException(status_code=404, detail="Leave request not found")
    if leave_req.employee_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot cancel another user's request")
    if leave_req.status not in ("pending", "approved"):
        raise HTTPException(status_code=400, detail="Cannot cancel this request")

    # If was approved, restore quota
    if leave_req.status == "approved":
        year = leave_req.start_date.year
        quota = (
            db.query(LeaveQuota)
            .filter(LeaveQuota.employee_id == current_user.id, LeaveQuota.year == year)
            .first()
        )
        if quota:
            quota.used_quota = max(0, quota.used_quota - leave_req.total_days)

    leave_req.status = "cancelled"
    db.commit()
    db.refresh(leave_req)
    return _enrich(leave_req, db)
