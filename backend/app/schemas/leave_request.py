from pydantic import BaseModel, model_validator
from datetime import date, datetime
from typing import Optional


class LeaveRequestCreate(BaseModel):
    start_date: date
    end_date: date
    reason: Optional[str] = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date < self.start_date:
            raise ValueError("end_date cannot be before start_date")
        return self


class LeaveRequestOut(BaseModel):
    id: int
    employee_id: int
    start_date: date
    end_date: date
    total_days: int
    reason: Optional[str]
    status: str
    reviewed_by: Optional[int]
    reviewed_at: Optional[datetime]
    review_note: Optional[str]
    created_at: datetime
    employee_name: Optional[str] = None
    reviewer_name: Optional[str] = None

    class Config:
        from_attributes = True


class LeaveReviewRequest(BaseModel):
    review_note: Optional[str] = None
