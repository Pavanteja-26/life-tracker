# LifeTrack – Daily Routine & Lifestyle Tracker

> A complete, full-stack MERN application for tracking tasks, nutrition, sleep, and habits — built as a B.Tech mini-project.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb)](https://mongodb.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-orange)](https://jwt.io/)

---

## 1. Project Introduction

**LifeTrack** is a unified personal lifestyle management platform built on the MERN stack (MongoDB, Express.js, React.js, Node.js). It allows users to monitor and improve their daily habits, tasks, nutrition, and sleep — all from a single, beautifully designed dashboard.

---

## 2. Problem Statement

Modern individuals struggle to maintain a consistent routine due to the lack of a centralised tool that tracks multiple lifestyle dimensions simultaneously. Existing apps focus on a single domain (task management, calorie counting, or sleep). LifeTrack solves this by integrating all of them in one place with real data visualisation.

---

## 3. Objectives

- Provide a secure, authenticated personal lifestyle journal.
- Allow users to manage tasks with priority and category filters.
- Track daily food intake with calorie goals.
- Monitor sleep patterns and durations.
- Build and maintain daily habits with streak tracking.
- Visualise weekly and monthly trends through interactive charts.
- Persist all user preferences (theme, goals) in the database.

---

## 4. Features

### ✅ Authentication
- User registration with password strength indicator
- JWT-based login with 30-day session persistence
- Protected routes (frontend + backend)
- Change password, edit profile
- Secure password hashing with bcrypt (salt 12)

### ✅ Dashboard
- Personalised greeting with date and motivation
- Live stats: tasks, calories, sleep, habits
- Quick task creation
- Calorie progress bar
- Sleep summary with goal comparison
- Today's habits checklist

### ✅ Task Management
- Full CRUD with priority (Low / Medium / High) and category (Study / Work / Health / Personal)
- Due dates with overdue detection
- Filter by status, category, priority
- Search by keyword
- Task completion progress bar

### ✅ Food & Nutrition Tracker
- Log meals by type (Breakfast, Lunch, Dinner, Snack)
- Calories, serving size
- Browse by date
- Daily calorie goal progress
- Grouped meal view with per-meal subtotals

### ✅ Sleep Tracker
- Log bedtime and wake-up time (auto handles midnight crossing)
- Full history with per-record goal badge
- 7-day average and goal achievement %
- Notes per record
- Edit/delete records

### ✅ Habit Tracker
- Create habits with category, frequency, and custom colour
- One-click daily completion toggle (prevents duplicates)
- Today's progress bar
- Full CRUD

### ✅ Analytics
- 4 interactive charts (Recharts): Tasks, Calories, Sleep, Habits
- Weekly + monthly aggregated statistics
- Real MongoDB data — no hardcoded values

### ✅ Settings
- Edit profile name
- Change password
- Calorie goal and sleep goal (persisted in DB)
- Dark mode toggle (persisted in DB)

---

## 5. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router DOM v6 |
| Styling | Plain CSS3 (Flexbox, Grid, CSS Variables, Dark Mode) |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js 18+, Express.js 4 |
| Database | MongoDB 7, Mongoose 8 |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Environment | dotenv |

---

## 6. System Architecture

```
Client (React + Vite)
    │  Axios + JWT Bearer Token
    ▼
Express REST API (Node.js)
    │  Mongoose ORM
    ▼
MongoDB Atlas / Local
```

**Authentication flow:**
1. User registers/logs in → receives JWT
2. JWT stored in `localStorage` as `lt_token`
3. Axios interceptor attaches `Authorization: Bearer <token>` to every request
4. Backend `protect` middleware verifies token → attaches `req.user`
5. All DB queries scoped to `req.user._id`

---

## 7. Project Folder Structure

```
LifeTrack/
├── client/                  # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── FoodTracker.jsx
│   │   │   ├── SleepTracker.jsx
│   │   │   ├── HabitTracker.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/
│   │   │   └── api.js        # Axios instance + all service calls
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
│
└── server/                  # Express backend
    ├── config/
    │   └── db.js
    ├── middleware/
    │   └── auth.js           # JWT protect middleware
    ├── models/
    │   ├── User.js
    │   ├── Task.js
    │   ├── Food.js
    │   ├── Sleep.js
    │   ├── Habit.js
    │   └── HabitCompletion.js
    ├── routes/
    │   ├── auth.js
    │   ├── users.js
    │   ├── tasks.js
    │   ├── food.js
    │   ├── sleep.js
    │   ├── habits.js
    │   └── analytics.js
    ├── server.js
    ├── .env.example
    └── package.json
```

---

## 8. Database Models

### User
| Field | Type | Notes |
|---|---|---|
| name | String | Required |
| email | String | Unique, lowercase |
| password | String | bcrypt hashed, `select: false` |
| preferences.theme | String | light / dark |
| preferences.calorieGoal | Number | Default 2000 |
| preferences.sleepGoal | Number | Minutes, default 480 |

### Task
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | ref: User |
| title | String | Required |
| description | String | Optional |
| category | String | Study/Work/Health/Personal |
| priority | String | Low/Medium/High |
| dueDate | Date | Optional |
| completed | Boolean | Default false |
| completedAt | Date | Set when completed |

### Food
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | ref: User |
| name | String | Required |
| mealType | String | Breakfast/Lunch/Dinner/Snack |
| calories | Number | Optional |
| servingSize | String | Optional |
| date | String | YYYY-MM-DD |

### Sleep
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | ref: User |
| sleepStart | Date | Required |
| wakeUp | Date | Required |
| durationMinutes | Number | Computed |
| date | String | YYYY-MM-DD |
| notes | String | Optional |

### Habit
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | ref: User |
| name | String | Required |
| description | String | Optional |
| category | String | 8 options |
| frequency | String | daily / weekly |
| color | String | Hex colour |

### HabitCompletion
| Field | Type | Notes |
|---|---|---|
| habitId | ObjectId | ref: Habit |
| userId | ObjectId | ref: User |
| date | String | YYYY-MM-DD |
| Unique index on habitId + date | | Prevents duplicates |

---

## 9. API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /register | Register new user | ❌ |
| POST | /login | Login | ❌ |
| GET | /me | Get current user | ✅ |
| POST | /logout | Logout | ✅ |

### Users — `/api/users`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /profile | Get profile | ✅ |
| PATCH | /profile | Update name / preferences | ✅ |
| PATCH | /password | Change password | ✅ |

### Tasks — `/api/tasks`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | / | Get tasks (filterable) | ✅ |
| POST | / | Create task | ✅ |
| PATCH | /:id | Update task | ✅ |
| DELETE | /:id | Delete task | ✅ |

### Food — `/api/food`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | / | Get food entries by date | ✅ |
| POST | / | Log food | ✅ |
| PATCH | /:id | Edit entry | ✅ |
| DELETE | /:id | Delete entry | ✅ |

### Sleep — `/api/sleep`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | / | All records (last 30) | ✅ |
| GET | /latest | Latest record | ✅ |
| POST | / | Create record | ✅ |
| PATCH | /:id | Edit record | ✅ |
| DELETE | /:id | Delete record | ✅ |

### Habits — `/api/habits`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | / | All active habits + today completion | ✅ |
| POST | / | Create habit | ✅ |
| PATCH | /:id | Update habit | ✅ |
| DELETE | /:id | Delete habit + history | ✅ |
| POST | /:id/complete | Toggle today's completion | ✅ |
| GET | /:id/history | Completion history | ✅ |

### Analytics — `/api/analytics`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /dashboard | Today's summary | ✅ |
| GET | /weekly | Last 7 days per-day data | ✅ |
| GET | /monthly | Last 30 days aggregates | ✅ |

---

## 10. Installation Instructions

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- npm ≥ 9

### Clone & install

```bash
git clone https://github.com/Pavanteja-26/life-tracker.git
cd life-tracker

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

---

## 11. Environment Configuration

### Server (`server/.env`)
```env
MONGO_URI=mongodb://localhost:27017/lifetrack
PORT=5000
JWT_SECRET=your_super_secret_key_minimum_32_characters
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Client (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ **Never commit `.env` files.** Copy from `.env.example` and fill in your values.

---

## 12. Running Instructions

```bash
# Terminal 1 — Backend
cd server
npm run dev       # or: npm start

# Terminal 2 — Frontend
cd client
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

---

## 13. Testing Instructions

### Backend (manual via browser / Postman)

1. **Register:** `POST http://localhost:5000/api/auth/register`
   ```json
   { "name": "Test User", "email": "test@example.com", "password": "password123" }
   ```
2. **Login:** `POST http://localhost:5000/api/auth/login`
3. Copy the returned `token` and add to Postman as `Authorization: Bearer <token>`
4. Test all CRUD operations for tasks, food, sleep, habits
5. Verify 401 is returned without token

### Frontend (manual)

1. Register a new account
2. Create tasks with different priorities and categories
3. Log today's food and check calorie total
4. Add a sleep record and verify duration calculation
5. Add habits and mark them complete/incomplete
6. Open Analytics and verify charts render from real data
7. Go to Settings → change calorie goal → check Dashboard updates
8. Toggle dark mode → verify it persists

---

## 14. Deployment Instructions

### Backend → Render

1. Create a new **Web Service** on Render
2. Connect the GitHub repo, set root directory to `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`

### Frontend → Vercel

1. Import the repo into Vercel
2. Set root directory to `client`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variable: `VITE_API_URL=https://your-render-backend.onrender.com/api`

### Database → MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user and get the connection string
3. Add it as `MONGO_URI` in Render

---

## 15. Future Enhancements

- [ ] Push notifications / browser reminders
- [ ] PWA (Progressive Web App) support
- [ ] Export data to CSV / PDF
- [ ] Social sharing of achievements
- [ ] AI-based habit suggestions
- [ ] Calorie lookup via nutrition API (Nutritionix / Edamam)
- [ ] Google / GitHub OAuth login
- [ ] Advanced analytics with monthly calendar view
- [ ] Mobile app (React Native)

---

## Development Report

### Existing Features Preserved
- Task CRUD, Food CRUD, Sleep logging
- Sidebar, Header, responsive CSS layout
- Dark mode toggle
- Progress bar components

### New Features Implemented
- Complete JWT authentication (register/login/logout/me)
- User model with preferences persisted in MongoDB
- Protected routes (frontend + backend middleware)
- User-scoped data (all queries filtered by `userId`)
- Habit Tracker (full CRUD + daily completion toggle with duplicate prevention)
- HabitCompletion model with compound unique index
- Food editing, food date selector
- Sleep history list (last 30 records), edit/delete
- Sleep goal achievement tracker
- Task enhancements: priority, description, due dates, overdue detection, search
- Analytics page with 4 Recharts charts (weekly trends)
- Monthly analytics summary
- Settings with real profile editing, password change, goal persistence
- React Router DOM v6 routing (replaces useState page switching)
- AuthContext for global auth state
- Axios interceptors for automatic token attachment + 401 redirect
- Welcome banner on Dashboard with personalised greeting
- Calorie goal progress bar on Dashboard

### New Files Created
**Backend:** `middleware/auth.js`, `models/User.js`, `models/Habit.js`, `models/HabitCompletion.js`, `routes/auth.js`, `routes/users.js`, `routes/habits.js`, `routes/analytics.js`

**Frontend:** `context/AuthContext.jsx`, `components/ProtectedRoute.jsx`, `pages/Login.jsx`, `pages/Register.jsx`, `pages/HabitTracker.jsx`, `pages/Analytics.jsx`

### Files Modified
**Backend:** `server.js`, `models/Task.js`, `models/Food.js`, `models/Sleep.js`, `routes/tasks.js`, `routes/food.js`, `routes/sleep.js`

**Frontend:** `App.jsx`, `components/Sidebar.jsx`, `components/Header.jsx`, `services/api.js`, `pages/Dashboard.jsx`, `pages/Tasks.jsx`, `pages/FoodTracker.jsx`, `pages/SleepTracker.jsx`, `pages/Settings.jsx`, `index.css`

### New Dependencies
- `react-router-dom` (frontend routing)
- `recharts` (data visualisation)

### Production Build
✅ `vite build` — builds successfully in 1.22s, zero errors

---

*Built with ❤️ as a B.Tech FSWD Mini-Project*
