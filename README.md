# LifeTrack — Daily Routine & Lifestyle Tracker

A modern, full-stack web application to help you manage daily tasks, track food intake, and monitor your sleep schedule.

---

## What LifeTrack Does

LifeTrack is a simple lifestyle management dashboard that helps you:
- **Manage daily tasks** — add, complete, and delete your to-dos
- **Track food intake** — log meals with calorie counts
- **Monitor sleep** — record sleep and wake times to see your sleep duration
- **View a dashboard** — get a daily overview of your progress at a glance

---

## Features Implemented

- ✅ Dashboard with 4 live stats (tasks, calories, sleep, completion rate)
- ✅ Task management (add, complete, delete, filter by status)
- ✅ Food tracker (add entries by meal type, view daily calorie total)
- ✅ Sleep tracker (log sleep/wake times, handles midnight crossover)
- ✅ Settings page with dark mode toggle
- ✅ Responsive layout (desktop, tablet, mobile)
- ✅ Sidebar navigation with collapsible mobile menu
- ✅ REST API with Express + MongoDB
- ✅ Real-time data — all dashboard stats come from the database

---

## Technologies Used

| Layer      | Technology                      |
|------------|---------------------------------|
| Frontend   | React.js (Vite)                 |
| Styling    | Plain CSS (Flexbox & Grid)      |
| Icons      | Lucide React                    |
| HTTP       | Axios                           |
| Backend    | Node.js + Express.js            |
| Database   | MongoDB + Mongoose              |

---

## Project Structure

```
lifetrack/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx    # Navigation sidebar
│   │   │   └── Header.jsx     # Top header with date & greeting
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx  # Main overview page
│   │   │   ├── Tasks.jsx      # Task management
│   │   │   ├── FoodTracker.jsx# Food logging
│   │   │   ├── SleepTracker.jsx# Sleep recording
│   │   │   └── Settings.jsx   # App settings
│   │   ├── services/
│   │   │   └── api.js         # Axios API service layer
│   │   ├── App.jsx            # Root component & routing
│   │   ├── main.jsx           # React entry point
│   │   └── index.css          # Global styles
│   ├── .env                   # Frontend environment variables
│   ├── .env.example
│   └── package.json
├── server/                    # Express backend
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── Task.js            # Task schema
│   │   ├── Food.js            # Food entry schema
│   │   └── Sleep.js           # Sleep record schema
│   ├── routes/
│   │   ├── tasks.js           # /api/tasks endpoints
│   │   ├── food.js            # /api/food endpoints
│   │   └── sleep.js           # /api/sleep endpoints
│   ├── server.js              # Express app entry point
│   ├── .env                   # Backend environment variables
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Prerequisites

Make sure you have these installed:
- **Node.js** v18+ — https://nodejs.org
- **MongoDB** (local) — https://www.mongodb.com/try/download/community
- **npm** (comes with Node.js)

To verify:
```bash
node --version
npm --version
mongod --version
```

---

## Installation

### 1. Clone or navigate to the project

```bash
cd lifetrack
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

```bash
cd ../server
npm install
```

---

## Configuration

### Backend (`server/.env`)

Copy the example and edit if needed:
```bash
cp server/.env.example server/.env
```

Contents:
```
MONGO_URI=mongodb://localhost:27017/lifetrack
PORT=5000
JWT_SECRET=lifetrack_jwt_secret_2024
```

### Frontend (`client/.env`)

Copy the example:
```bash
cp client/.env.example client/.env
```

Contents:
```
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

You need **two terminal windows**.

### Terminal 1 — Start MongoDB (if not already running as a service)

```bash
mongod
```

### Terminal 2 — Start the Backend

```bash
cd server
npm run dev
```

You should see:
```
Server running on port 5000
MongoDB connected
```

### Terminal 3 — Start the Frontend

```bash
cd client
npm run dev
```

You should see:
```
VITE ready in Xms
Local: http://localhost:5173/
```

Open **http://localhost:5173** in your browser.

---

## API Endpoints

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint      | Description            |
|--------|---------------|------------------------|
| GET    | /health       | Check API is running   |

### Tasks
| Method | Endpoint         | Description                   |
|--------|------------------|-------------------------------|
| GET    | /tasks           | Get today's tasks             |
| POST   | /tasks           | Create a new task             |
| PATCH  | /tasks/:id       | Update task (title/completed) |
| DELETE | /tasks/:id       | Delete a task                 |

**POST /tasks body:**
```json
{
  "title": "Study for exam",
  "category": "Study"
}
```
Categories: `Study`, `Work`, `Health`, `Personal`

### Food
| Method | Endpoint         | Description            |
|--------|------------------|------------------------|
| GET    | /food            | Get today's food logs  |
| POST   | /food            | Add a food entry       |
| DELETE | /food/:id        | Delete a food entry    |

**POST /food body:**
```json
{
  "name": "Oatmeal",
  "mealType": "Breakfast",
  "calories": 350
}
```
Meal types: `Breakfast`, `Lunch`, `Dinner`, `Snack`

### Sleep
| Method | Endpoint         | Description               |
|--------|------------------|---------------------------|
| GET    | /sleep/latest    | Get most recent sleep log |
| POST   | /sleep           | Create a sleep record     |

**POST /sleep body:**
```json
{
  "sleepStart": "2026-11-01T23:00:00.000Z",
  "wakeUp": "2026-11-02T07:00:00.000Z"
}
```

---

## Testing with Postman

1. Open Postman and create a new Collection named **LifeTrack API**
2. Set the base URL variable to `http://localhost:5000/api`
3. Test the health check first:
   - `GET http://localhost:5000/api/health`
   - Expected: `{ "status": "OK", "message": "LifeTrack API is running" }`
4. Create a task:
   - `POST http://localhost:5000/api/tasks`
   - Body (raw JSON): `{ "title": "My first task", "category": "Personal" }`
5. Get today's tasks:
   - `GET http://localhost:5000/api/tasks`
6. Mark task as done (replace `:id` with actual MongoDB `_id`):
   - `PATCH http://localhost:5000/api/tasks/:id`
   - Body: `{ "completed": true }`
7. Log a meal:
   - `POST http://localhost:5000/api/food`
   - Body: `{ "name": "Chicken Rice", "mealType": "Lunch", "calories": 450 }`

---

## Database Models

### Task
```js
{ title: String, category: String, completed: Boolean, createdAt: Date }
```

### Food
```js
{ name: String, mealType: String, calories: Number, createdAt: Date }
```

### Sleep
```js
{ sleepStart: Date, wakeUp: Date, durationMinutes: Number, createdAt: Date }
```

---

## Limitations of This Prototype

1. **No user authentication** — all data is shared in a single demo pool. Not suitable for multiple users.
2. **No data isolation** — anyone accessing the same server sees all records.
3. **No recurring reminders** — task scheduling is not implemented.
4. **No nutritional analysis** — only basic calorie totals are shown.
5. **No sleep stage analysis** — only total duration is tracked.
6. **Local MongoDB only** — no cloud database configured.
7. **No pagination** — long lists are shown in full.
8. **Tasks are date-filtered** — only today's records are shown for tasks and food.

---

## Troubleshooting

**"Could not load data. Is the server running?"**
→ Make sure `npm run dev` is running in the `server/` folder and MongoDB is active.

**"MongoDB connection error"**
→ Start MongoDB with `mongod` or ensure your MongoDB service is running.

**Frontend shows blank page**
→ Check browser console for errors. Ensure both servers are running.

**Port already in use**
→ Change `PORT=5001` in `server/.env` and update `VITE_API_URL` in `client/.env` accordingly.
