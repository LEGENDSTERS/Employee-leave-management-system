from sqlalchemy import Column, Integer, String,ForeignKey
from database import Base

class Employee(Base):

    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    email = Column(
        String(100),
        unique=True,
        nullable=False
    )

    department = Column(String(50))

    role = Column(String(50))

    leave_balance = Column(Integer, default=0)

class LeaveRequest(Base):

    __tablename__ = "leave_requests"

    id = Column(Integer, primary_key=True, index=True)

    employee_id = Column(
        Integer,
        ForeignKey("employees.id")
    
    )
    leave_type = Column(String(50))
    start_date = Column(String(20))

    end_date = Column(String(20))

    total_days = Column(Integer)

    reason = Column(String(255))

    cancel_reason = Column(String(255))

    status = Column(
        String(20),
        default="Pending"
    )
class Notification(Base):

    __tablename__ = "notifications"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    employee_id = Column(
        Integer,
        ForeignKey("employees.id")
    )

    message = Column(String(255))

    status = Column(
        String(20),
        default="Unread"
    )
class AuditLog(Base):

    __tablename__ = "audit_logs"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    action = Column(
        String(100)
    )

    details = Column(
        String(255)
    )

    created_at = Column(
        String(50)
    )

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(
        String(100),
        unique=True,
        nullable=False
    )

    password = Column(
        String(255),
        nullable=False
    )

    role = Column(
        String(20),
        nullable=False
    )

    employee_id = Column(
        Integer,
        nullable=True
    )