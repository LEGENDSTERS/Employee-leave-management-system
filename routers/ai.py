from fastapi import APIRouter
from pydantic import BaseModel
import requests
from collections import Counter
from database import SessionLocal
from models import Employee, LeaveRequest
from fastapi import HTTPException
import os 
from dotenv import load_dotenv
load_dotenv()
OPENROUTER_API_KEY=os.getenv("OPENROUTER_API_KEY")
print("API KEY =", OPENROUTER_API_KEY)

router = APIRouter(
    prefix="/ai",
    tags=["AI"]
)




class PromptRequest(BaseModel):
    prompt: str


@router.post("/chat")
def chat_with_ai(data: PromptRequest):

    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": "openai/gpt-oss-120b:free",
            "messages": [
    {
    "role": "system",
    "content": """
You are an HR Leave Assistant.

Based on the user's reason, determine the most appropriate leave type.

Valid leave types:
- Annual Leave
- Sick Leave
- Casual Leave
- Maternity Leave
- Paternity Leave
- Unpaid Leave
- Emergency Leave

Return ONLY valid JSON in this exact format:

{
  "leave_type": "Leave Type",
  "reason": "Professional leave reason in 3-4 sentences"
}

Do not return explanations.
Do not return markdown.
Do not return code blocks.
Return JSON only.
"""
},
    {
        "role": "user",
        "content": data.prompt
    }
]
        }
    )

    result = response.json()

    reply = result["choices"][0]["message"]["content"]

    return {
    "reply": reply
}

@router.get("/admin-insights")
def admin_insights():

    db = SessionLocal()

    try:

        employees = db.query(Employee).all()
        leave_requests = db.query(LeaveRequest).all()

        pending = len([r for r in leave_requests if r.status == "Pending"])
        approved = len([r for r in leave_requests if r.status == "Approved"])
        rejected = len([r for r in leave_requests if r.status == "Rejected"])

        leave_types = Counter(
            r.leave_type for r in leave_requests
        )

        most_common_leave = (
            leave_types.most_common(1)[0][0]
            if leave_types else "None"
        )

        low_balance = len([
            e for e in employees
            if (e.leave_balance or 0) < 5
        ])

        raw_data = f"""
Employees: {len(employees)}
Pending Requests: {pending}
Approved Requests: {approved}
Rejected Requests: {rejected}
Most Requested Leave Type: {most_common_leave}
Employees With Low Balance: {low_balance}
"""

        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "openai/gpt-oss-120b:free",
                "messages": [
                    {
                        "role": "system",
                        "content": """
You are an HR analytics assistant.

Do not repeat all statistics directly.

Instead provide 4-5 short observations about the leave data.

Rules:
- Maximum 5 bullet points.
- One sentence per bullet.
- Mention notable trends.
- Mention pending approvals.
- Mention low leave balances if present.
- Mention the most common leave type if available.
- Keep each bullet under 15 words.
"""
},


                    {
                        "role": "user",
                        "content": raw_data
                    }
                ]
            }
        )

        result = response.json()

        print("\n====== OPENROUTER RESPONSE ======")
        print(result)
        print("==============================")

        return {
            "raw": result
        }

    finally:
        db.close()

@router.get("/analyze-request/{request_id}")
def analyze_request(request_id: int):

    db = SessionLocal()

    try:

        leave_request = (
            db.query(LeaveRequest)
            .filter(LeaveRequest.id == request_id)
            .first()
        )

        if not leave_request:
            raise HTTPException(
                status_code=404,
                detail="Leave request not found"
            )

        employee = (
            db.query(Employee)
            .filter(Employee.id == leave_request.employee_id)
            .first()
        )

        prompt = f"""
Employee Name: {employee.name}
Department: {employee.department}
Leave Balance: {employee.leave_balance}

Leave Type: {leave_request.leave_type}
Start Date: {leave_request.start_date}
End Date: {leave_request.end_date}
Total Days: {leave_request.total_days}

Reason:
{leave_request.reason}

Provide:
1. Recommendation (APPROVE, REVIEW, or REJECT)
2. Three short bullet points explaining why.

Keep response under 100 words.
"""

        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": "openai/gpt-oss-120b:free",
                "messages": [
                    {
                        "role": "system",
                        "content": """
You are an HR leave approval assistant.

Review leave requests objectively.

Return:
Recommendation: APPROVE, REVIEW, or REJECT

Then 3 short bullet points.
"""
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ]
            }
        )

        result = response.json()

        return {
            "analysis": result["choices"][0]["message"]["content"]
        }

    finally:
        db.close()

    