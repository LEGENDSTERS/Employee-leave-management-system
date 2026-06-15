# LeaveManagement HR — React Frontend

A Batman-themed glassmorphism HR platform built with React + Vite, connecting to your FastAPI + MySQL backend.

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server (proxies /api → http://localhost:8000)
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── services/
│   └── api.js          # All fetch calls to FastAPI backend
├── components/
│   ├── Shell.jsx        # App layout: sidebar + topbar
│   ├── Modal.jsx        # Reusable modal
│   ├── StatusBadge.jsx  # Pending/Approved/Rejected/Cancelled badges
│   └── Toast.jsx        # Global toast notification system
├── pages/
│   ├── Dashboard.jsx    # Stats + Chart.js charts
│   ├── Employees.jsx    # Full CRUD table
│   ├── LeaveRequests.jsx # Approve / reject / cancel
│   ├── ApplyLeave.jsx   # Leave request form
│   └── Notifications.jsx # Per-employee notifications
├── App.jsx              # React Router setup
├── main.jsx
└── index.css            # Full design system (Batman theme)
```

## Backend URL

The API base URL is set in `src/services/api.js`:

```js
const BASE_URL = 'http://localhost:8000';
```

Change this to your deployed FastAPI URL for production.

## Dashboard API Flexibility

The Dashboard page handles several possible response shapes from `GET /dashboard/`.
It looks for these keys (picks whichever exists):

| Stat              | Keys tried                                     |
|-------------------|------------------------------------------------|
| Total employees   | `total_employees`, `employees_count`           |
| Pending leaves    | `pending_leaves`, `pending_requests`           |
| Approved this month| `approved_leaves`, `approved_requests`        |
| Dept breakdown    | `department_distribution`, `departments_breakdown` |
| Monthly trend     | `monthly_leave_trend`, `monthly_trends`        |

If none of these keys match, it falls back to showing raw JSON so you can adjust the key names.

## Tech Stack

- React 18 + React Router v6
- Vite 5
- Chart.js + react-chartjs-2
- Space Grotesk + JetBrains Mono (Google Fonts)
- Pure CSS design system (no Tailwind, no component lib)
