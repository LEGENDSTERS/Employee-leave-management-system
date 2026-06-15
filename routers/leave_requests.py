from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from audit_helper import create_audit_log
from database import SessionLocal
from models import Employee, LeaveRequest, Notification
from schemas import LeaveRequestCreate, CancelLeaveRequest

router = APIRouter(
    prefix="/leave-requests",
    tags=["Leave Requests"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_leave_request(
    leave_request: LeaveRequestCreate,
    db: Session = Depends(get_db)
):

    employee = db.query(Employee).filter(
        Employee.id == leave_request.employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    from_date = datetime.strptime(
        leave_request.start_date,
        "%Y-%m-%d"
    )

    to_date = datetime.strptime(
        leave_request.end_date,
        "%Y-%m-%d"
    )

    total_days = (
        to_date - from_date
    ).days + 1

    new_request = LeaveRequest(
        employee_id=leave_request.employee_id,
        leave_type=leave_request.leave_type,
        start_date=leave_request.start_date,
        end_date=leave_request.end_date,
        total_days=total_days,
        reason=leave_request.reason
    )

    db.add(new_request)

    db.commit()

    db.refresh(new_request)

    return new_request


@router.get("/")
def get_all_leave_requests(
    db: Session = Depends(get_db)
):

    leave_requests = db.query(
        LeaveRequest
    ).all()

    return leave_requests


@router.get("/{leave_id}")
def get_leave_request(
    leave_id: int,
    db: Session = Depends(get_db)
):

    leave_request = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.id == leave_id
    ).first()

    if leave_request is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found"
        )

    return leave_request




@router.put("/{leave_id}/approve")
    
def approve_leave_request(
    leave_id: int,
    db: Session = Depends(get_db)
):

    leave_request = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.id == leave_id
    ).first()

    if leave_request is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found"
        )

    if leave_request.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending leave can be approved"
        )

    employee = db.query(Employee).filter(
        Employee.id == leave_request.employee_id
    ).first()

    if employee.leave_balance < leave_request.total_days:
        raise HTTPException(
            status_code=400,
            detail="Insufficient leave balance"
        )

    employee.leave_balance -= leave_request.total_days

    leave_request.status = "Approved"

    notification = Notification(
        employee_id=employee.id,
        message="Your leave request has been approved"
    )

    db.add(notification)

    db.commit()

    db.refresh(leave_request)

    create_audit_log(
    db,
    "LEAVE_APPROVED",
    f"{employee.name}'s leave request was approved"
)


    return leave_request


   


@router.put("/{leave_id}/reject")
def reject_leave_request(
    leave_id: int,
    db: Session = Depends(get_db)
):

    leave_request = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.id == leave_id
    ).first()

    if leave_request is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found"
        )

    if leave_request.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending leave can be rejected"
        )

    leave_request.status = "Rejected"

    notification = Notification(
        employee_id=leave_request.employee_id,
        message="Your leave request has been rejected"
    )

    db.add(notification)

    db.commit()

    db.refresh(leave_request)

    employee = db.query(Employee).filter(
    Employee.id == leave_request.employee_id
).first()

    create_audit_log(
    db,
    "LEAVE_REJECTED",
    f"{employee.name}'s leave request was rejected"
)

    return leave_request


@router.put("/{leave_id}/cancel")
def cancel_leave_request(
    leave_id: int,
    cancel_data: CancelLeaveRequest,
    db: Session = Depends(get_db)
):

    leave_request = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.id == leave_id
    ).first()

    if leave_request is None:
        raise HTTPException(
            status_code=404,
            detail="Leave request not found"
        )

    if leave_request.employee_id != cancel_data.employee_id:
        raise HTTPException(
            status_code=403,
            detail="Only the owner can cancel this leave request"
        )

    if leave_request.status != "Pending":
        raise HTTPException(
            status_code=400,
            detail="Only pending leave can be cancelled"
        )

    leave_request.cancel_reason = (
        cancel_data.cancel_reason
    )

    leave_request.status = "Cancelled"

    notification = Notification(
        employee_id=leave_request.employee_id,
        message="Your leave request has been cancelled"
    )

    db.add(notification)

    db.commit()

    db.refresh(leave_request)


    return {
        "success": True,
        "message": "Leave request cancelled successfully",
        "data": {
            "leave_request_id": leave_request.id,
            "status": leave_request.status
        }
    }