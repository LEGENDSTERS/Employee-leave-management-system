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

## License

This project is developed for educational and portfolio purposes.
