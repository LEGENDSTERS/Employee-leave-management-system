from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Employee, LeaveRequest

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_dashboard(
    db: Session = Depends(get_db)
):

    total_employees = db.query(
        Employee
    ).count()

    pending_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.status == "Pending"
    ).count()

    approved_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.status == "Approved"
    ).count()

    rejected_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.status == "Rejected"
    ).count()

    cancelled_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.status == "Cancelled"
    ).count()

    return {
        "total_employees": total_employees,
        "pending_requests": pending_requests,
        "approved_requests": approved_requests,
        "rejected_requests": rejected_requests,
        "cancelled_requests": cancelled_requests
    }
@router.get("/employees/{employee_id}/summary")
def employee_leave_summary(
    employee_id: int,
    db: Session = Depends(get_db)
):

    employee = db.query(Employee).filter(
        Employee.id == employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    pending_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.employee_id == employee_id,
        LeaveRequest.status == "Pending"
    ).count()

    approved_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.employee_id == employee_id,
        LeaveRequest.status == "Approved"
    ).count()

    rejected_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.employee_id == employee_id,
        LeaveRequest.status == "Rejected"
    ).count()

    cancelled_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.employee_id == employee_id,
        LeaveRequest.status == "Cancelled"
    ).count()

    return {
        "success": True,
        "message": "Employee leave summary fetched successfully",
        "data": {
            "employee_id": employee.id,
            "employee_name": employee.name,
            "total_leave_balance": employee.leave_balance,
            "pending_requests": pending_requests,
            "approved_requests": approved_requests,
            "rejected_requests": rejected_requests,
            "cancelled_requests": cancelled_requests
        }
    }