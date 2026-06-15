from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from models import AuditLog
from audit_helper import create_audit_log

from database import SessionLocal
from models import Employee,LeaveRequest
from models import Employee, Notification
from schemas import EmployeeCreate,EmployeeUpdate,LeaveBalanceUpdate

router = APIRouter(
    prefix="/employees",
    tags=["Employees"]
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_employee(
    employee: EmployeeCreate,
    db: Session = Depends(get_db)
):

    existing_employee = db.query(Employee).filter(
        Employee.email == employee.email
    ).first()

    if existing_employee:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    new_employee = Employee(
        name=employee.name,
        email=employee.email,
        department=employee.department,
        role=employee.role,
        leave_balance=employee.leave_balance
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    
    create_audit_log(
    db,
    "EMPLOYEE_CREATED",
    f"Employee {employee.name} was created"
)
    return new_employee





@router.get("/")
def get_all_employees(
    db: Session = Depends(get_db)
):
    employees = db.query(Employee).all()

    return employees





@router.get("/{employee_id}")
def get_employee_by_id(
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

    return employee

@router.put("/{employee_id}")
def update_employee(
    employee_id: int,
    updated_employee: EmployeeUpdate,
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

    employee.name = updated_employee.name
    employee.department = updated_employee.department
    employee.role = updated_employee.role
    employee.leave_balance = updated_employee.leave_balance

    db.commit()

    db.refresh(employee)

    return employee


@router.delete("/{employee_id}")
def delete_employee(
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
    
    employee_name = employee.name

    db.delete(employee)

    db.commit()
    
    log = AuditLog(
    action="EMPLOYEE_DELETED",
    details=f"Employee {employee_name} was deleted",
    created_at=str(datetime.now())
)
    
    log = AuditLog(
    action="EMPLOYEE_DELETED",
    details=f"Employee {employee_name} was deleted",
    created_at=str(datetime.now())
)
    db.add(log)
    db.commit()


    return {
        "message": "Employee deleted successfully"
    }

@router.get("/{employee_id}/leave-balance")
def get_leave_balance(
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

    return {
        "employee_id": employee.id,
        "name": employee.name,
        "leave_balance": employee.leave_balance
    }
@router.put("/{employee_id}/leave-balance")
def update_leave_balance(
    employee_id: int,
    balance_data: LeaveBalanceUpdate,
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

    if balance_data.leave_balance < 0:
        raise HTTPException(
            status_code=400,
            detail="Leave balance cannot be negative"
        )

    employee.leave_balance = (
        balance_data.leave_balance
    )

    db.commit()

    db.refresh(employee)

    return {
        "success": True,
        "message": "Leave balance updated successfully",
        "data": {
            "employee_id": employee.id,
            "leave_balance": employee.leave_balance
        }
    }
@router.get("/{employee_id}/leave-requests")
def get_employee_leave_requests(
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

    leave_requests = db.query(
        LeaveRequest
    ).filter(
        LeaveRequest.employee_id == employee_id
    ).all()

    return leave_requests
@router.get("/{employee_id}/notifications")
def get_notifications(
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

    notifications = db.query(
        Notification
    ).filter(
        Notification.employee_id == employee_id
    ).all()

    return notifications



