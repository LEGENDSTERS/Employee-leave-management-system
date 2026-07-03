# Employee Leave Management System

## Overview

The Employee Leave Management System is a full-stack web application designed to streamline employee leave requests and approval workflows within an organization.

The system allows employees to apply for leave, track leave status, and receive notifications, while administrators can manage employees, review leave requests, monitor dashboards, and view audit logs.

---

## Features

### Employee Features

* Employee Registration and Management
* Apply for Leave Requests
* View Personal Leave History
* Track Leave Status
* Receive Notifications

### Administrator Features

* Employee Management
* Leave Request Approval/Rejection
* Dashboard with Leave Statistics
* Audit Log Monitoring
* User Management

### System Features

* RESTful API Architecture
* MySQL Database Integration
* Role-Based Access Control
* Frontend and Backend Separation
* Secure Data Validation using Pydantic

---

## Technology Stack

### Backend

* FastAPI
* SQLAlchemy
* Pydantic
* Uvicorn

### Database

* MySQL

### Frontend

* React.js
* Vite
* React Router
* Chart.js

### Version Control

* Git
* GitHub

---

## Project Structure

```text
EMPLOYEE/
│
├── main.py
├── database.py
├── models.py
├── schemas.py
│
├── routers/
│   ├── employees.py
│   ├── leave_requests.py
│   ├── notifications.py
│   ├── dashboard.py
│   ├── users.py
│   └── ai.py
│
├── hrfronted-v2/
│   └── hr-frontend/
│       ├── src/
│       ├── public/
│       └── package.json
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/LEGENDSTERS/Employee-leave-management-system.git
cd Employee-leave-management-system
```

### Create Virtual Environment

```bash
python -m venv .venv
```

### Activate Virtual Environment

Windows:

```bash
.venv\Scripts\activate
```

### Install Backend Dependencies

```bash
pip install fastapi uvicorn sqlalchemy pymysql pydantic
```

---

## Database Configuration

1. Create a MySQL database.

```sql
CREATE DATABASE employee_leave_management;
```

2. Update database connection settings inside `database.py`.

Example:

```python
DATABASE_URL = "mysql+pymysql://username:password@localhost/employee_leave_management"
```

---

## Run Backend Server

```bash
uvicorn main:app --reload
```

API Documentation:

```text
http://127.0.0.1:8000/docs
```

Swagger UI will automatically be available.

---

## Frontend Setup

Navigate to frontend folder:

```bash
cd hrfronted-v2/hr-frontend
```

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Frontend will be available at:

```text
http://localhost:5173
```

---

## API Endpoints

### Employees

* GET /employees
* POST /employees
* PUT /employees/{id}
* DELETE /employees/{id}

### Leave Requests

* GET /leave_requests
* POST /leave_requests
* PUT /leave_requests/{id}
* DELETE /leave_requests/{id}

### Notifications

* GET /notifications

### Dashboard

* GET /dashboard

### Users

* Authentication and User Management APIs

---

## Future Enhancements

* JWT Authentication
* Email Notifications
* Leave Balance Management
* Payroll Integration
* Report Generation
* Docker Deployment
* Cloud Hosting

---

## Author

Developed by Jeevan as a learning project to gain practical experience with:

* FastAPI
* REST APIs
* SQLAlchemy
* MySQL
* React
* Git & GitHub

---


USER INTERFACE:
Employee UI
<img width="959" height="413" alt="Screenshot 2026-07-03 134845" src="https://github.com/user-attachments/assets/9e674185-0a37-49e3-a1cb-8bb1d17a8053" />

Notification feature
<img width="959" height="392" alt="Screenshot 2026-07-03 134852" src="https://github.com/user-attachments/assets/cb249fa8-2b0a-466d-9cde-a492083d1712" />

AI model types leave request if user describes the leave
<img width="959" height="414" alt="Screenshot 2026-07-03 135000" src="https://github.com/user-attachments/assets/c7bb505c-e85f-49e2-a852-1c031a41a3c4" />


Admin UI
Dashboard
<img width="959" height="409" alt="Screenshot 2026-07-03 135411" src="https://github.com/user-attachments/assets/8ed68de1-b473-44b9-9c03-645e28dbae3f" />

Admin can create and delete employees
<img width="959" height="411" alt="Screenshot 2026-07-03 135420" src="https://github.com/user-attachments/assets/51fbb90c-848f-4cac-aef0-1e6ae2c0f2e3" />

Leave requests can approve or reject . The bot sign is an AI feature which suggests whether or not to approve leave based on reason and leave balance of respective employee
<img width="959" height="405" alt="Screenshot 2026-07-03 135435" src="https://github.com/user-attachments/assets/fe5e7b6f-7b17-4d6a-a367-53117a66af47" />


<img width="959" height="412" alt="Screenshot 2026-07-03 135441" src="https://github.com/user-attachments/assets/93f75164-f44d-4e23-9b1f-e4034282c723" />





## License

This project is developed for educational and portfolio purposes.
