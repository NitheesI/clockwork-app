# Clockwork — Personalised Routine Builder & Schedule Planner

> **Christ University Exercise-8: Full Stack REST API Application**

Clockwork is a full-stack REST API application built with **React, Vite, Node.js, Express.js, SQLite, and Tailwind CSS**. It allows users to build personalized daily routines based on their life stage, work hours, exercise preferences, habits, and medication times.

---

## 🏗️ Architecture

```
React Frontend (Vite + Tailwind CSS)
    ↓  Fetch API Requests
Node.js + Express REST API Server
    ↓  Parameterized SQL Queries
SQLite Database (sql.js / file persistence)
    ↓  JSON Responses ({ success, data, message })
React UI Rendering & Interactive Filtering
```

---

## 🚀 Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS v4
- **Backend**: Node.js, Express 5, CORS middleware
- **Database**: SQLite (`sql.js` with file persistence)
- **API Architecture**: RESTful API with query-parameter filtering

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Backend Server
```bash
npm run server
```
*Server runs at: `http://localhost:5000`*

### 3. Run the Frontend Development Server (In another terminal)
```bash
npm run dev
```
*Frontend runs at: `http://localhost:5173`*

---

## 📡 REST API Documentation

### Base URL
`http://localhost:5000`

### Endpoints Overview

| Method | Endpoint | Description | Status Codes |
|--------|----------|-------------|--------------|
| `GET` | `/api/users` | Retrieve all user profiles (supports query filtering) | `200 OK` |
| `GET` | `/api/users?life_stage=Student` | Filter profiles by Life Stage | `200 OK` |
| `GET` | `/api/users?exercise=Daily` | Filter profiles by Exercise frequency | `200 OK` |
| `GET` | `/api/users?life_stage=Student&exercise=Daily` | Combine multiple query parameter filters | `200 OK` |
| `GET` | `/api/users/:id` | Get single user profile by ID | `200 OK`, `404 Not Found` |
| `POST` | `/api/users` | Create a new user profile | `201 Created`, `400 Bad Request` |
| `PUT` | `/api/users/:id` | Update an existing user profile | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/api/users/:id` | Delete a user profile by ID | `200 OK`, `404 Not Found` |

---

## 🔍 Query-Parameter Filtering

The `GET /api/users` endpoint supports RESTful query parameters for filtering dataset records at the database level:

```bash
# Filter by life stage
GET /api/users?life_stage=Student

# Filter by exercise frequency
GET /api/users?exercise=Daily

# Filter by top priority
GET /api/users?top_priority=Learning

# Combine multiple parameters
GET /api/users?life_stage=Student&exercise=Daily
```

---

## 📝 Example JSON Payloads

### POST /api/users — Request Body
```json
{
  "name": "Alex",
  "lifeStage": "Student",
  "roleQ1": "Pomodoro (25m focus / 5m break)",
  "roleQ2": "Exam & Test Prep",
  "wakeTime": "06:00",
  "bedtime": "22:30",
  "peakHours": "Morning",
  "workStart": "08:30",
  "workEnd": "15:30",
  "exercise": "Daily",
  "topPriority": "Learning",
  "habit": "Read 30 minutes every day",
  "dayEndTime": "22:00"
}
```

### POST /api/users — Success Response (`201 Created`)
```json
{
  "success": true,
  "message": "Profile created successfully",
  "id": 6
}
```

### GET /api/users — Response (`200 OK`)
```json
{
  "success": true,
  "data": [
    {
      "id": 6,
      "name": "Alex",
      "life_stage": "Student",
      "role_q1": "Pomodoro (25m focus / 5m break)",
      "role_q2": "Exam & Test Prep",
      "medicine_time": "",
      "work_start": "08:30",
      "work_end": "15:30",
      "wake_time": "06:00",
      "bedtime": "22:30",
      "peak_hours": "Morning",
      "work_hours": 0,
      "exercise": "Daily",
      "top_priority": "Learning",
      "habit": "Read 30 minutes every day",
      "day_end_time": "22:00",
      "created_at": "2026-08-09 04:42:29"
    }
  ]
}
```

### Error Response Example (`400 Bad Request`)
```json
{
  "success": false,
  "error": "Name is required"
}
```

---

## 🎨 Tailwind CSS Configuration

Tailwind CSS v4 is compiled locally using `@tailwindcss/vite` in `vite.config.js` and `@import "tailwindcss";` in `src/index.css`. The application UI features responsive grid layouts, custom card styling, badges, and interactive filter controls.
