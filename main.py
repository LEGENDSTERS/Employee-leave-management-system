from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine
from models import Base


from routers import employees
from routers import leave_requests
from routers import dashboard
from routers import notifications
from routers import users
from routers import ai

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(employees.router)
app.include_router(leave_requests.router)
app.include_router(dashboard.router)
app.include_router(notifications.router)
app.include_router(users.router)
app.include_router(ai.router)
@app.get("/")
def home():
    return {
        "message": "Employee Leave Management API"
    }