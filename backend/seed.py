"""Seed script to create demo users for testing."""
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.core.database import SessionLocal, engine, Base
from app.core.auth import hash_password
from app.models.user import User
from app.models.session_token import SessionToken
from app.models.leave_quota import LeaveQuota
from app.models.leave_request import LeaveRequest

Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Check if already seeded
if db.query(User).first():
    print("Database already seeded. Skipping.")
    db.close()
    sys.exit(0)

# Create HR admin
hr = User(name="HR Admin", email="hr@company.com", password_hash=hash_password("hr123"), role="hr", department="Human Resources")
db.add(hr)

# Create managers
mgr1 = User(name="Manager One", email="manager1@company.com", password_hash=hash_password("manager123"), role="manager", department="Engineering")
mgr2 = User(name="Manager Two", email="manager2@company.com", password_hash=hash_password("manager123"), role="manager", department="Marketing")
db.add_all([mgr1, mgr2])
db.flush()

# Create employees
emp1 = User(name="Alice Employee", email="alice@company.com", password_hash=hash_password("emp123"), role="employee", department="Engineering", manager_id=mgr1.id)
emp2 = User(name="Bob Employee", email="bob@company.com", password_hash=hash_password("emp123"), role="employee", department="Engineering", manager_id=mgr1.id)
emp3 = User(name="Charlie Employee", email="charlie@company.com", password_hash=hash_password("emp123"), role="employee", department="Marketing", manager_id=mgr2.id)
db.add_all([emp1, emp2, emp3])
db.flush()

# Create leave quotas for current year
from datetime import datetime
current_year = datetime.now().year

for emp in [emp1, emp2, emp3]:
    db.add(LeaveQuota(employee_id=emp.id, year=current_year, total_quota=20))

db.commit()
print("Seeded successfully!")
print(f"  HR: hr@company.com / hr123")
print(f"  Manager 1: manager1@company.com / manager123")
print(f"  Manager 2: manager2@company.com / manager123")
print(f"  Employees: alice@company.com, bob@company.com, charlie@company.com / emp123")
db.close()
