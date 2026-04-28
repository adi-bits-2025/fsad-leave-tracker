from sqlalchemy import Column, Integer, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from app.core.database import Base


class LeaveQuota(Base):
    __tablename__ = "leave_quotas"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    year = Column(Integer, nullable=False)
    total_quota = Column(Integer, nullable=False, default=20)
    used_quota = Column(Integer, nullable=False, default=0)

    __table_args__ = (
        UniqueConstraint("employee_id", "year", name="uq_employee_year"),
    )

    employee = relationship("User", back_populates="leave_quotas")

    @property
    def remaining_quota(self) -> int:
        return self.total_quota - self.used_quota
