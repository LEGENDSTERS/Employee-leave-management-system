from pydantic import BaseModel, EmailStr

class EmployeeCreate(BaseModel):

    name: str
    email: EmailStr
    department: str
    role: str
    leave_balance: int

class EmployeeUpdate(BaseModel):
    name:str
    department:str
    role:str
    leave_balance:int

class LeaveRequestCreate(BaseModel):

    employee_id: int
    leave_type:str
    start_date: str
    end_date: str
    reason: str

class CancelLeaveRequest(BaseModel):
    employee_id: int
    cancel_reason: str

class LeaveBalanceUpdate(BaseModel):
    leave_balance: int
    updated_by:int
    reason:str

class UserCreate(BaseModel):

    username: str
    password: str
    role: str
    employee_id: int | None = None


class LoginRequest(BaseModel):

    username: str
    password: str

    
