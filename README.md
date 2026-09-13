# 🌟 LifeOS — Personal Routine, Study & Productivity Tracker

LifeOS is a **premium, production-grade full-stack web application** designed for disciplined daily routine management, college curriculum tracking, algorithmic LeetCode mastery, full-stack software development learning, habit consistency, focus sessions, and automated productivity reporting.

Built around the core loop:
### **PLAN → DO → TRACK → REVIEW → IMPROVE**

The **Today page is the heart of the application**, offering an interactive vertical timeline with 1-click completion that immediately calculates actual durations, updates habit streaks, and re-computes an algorithmic productivity score directly from MySQL database tables.

---

## ⚡ Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript & Vite
- **Styling:** Tailwind CSS with custom glassmorphism, responsive tokens, and dark/light mode
- **UI Components:** Lucide React icons, customized modern components
- **Data Visualization:** Recharts (30-day productivity trend, category time distribution donut, focus hours bar charts)
- **State & Server Cache:** TanStack Query v5 + React Context
- **Routing:** React Router v6 (20+ routes)
- **Animations & Micro-interactions:** Canvas-confetti celebrations, smooth transition badges

### Backend
- **Runtime:** Node.js (v22) + Express.js + TypeScript
- **Database & ORM:** MySQL 8.0+ with Prisma ORM
- **Authentication:** JWT tokens + bcryptjs password hashing + protected route middlewares
- **Validation:** Zod request validation
- **Architecture:** Controller/Service/Middleware pattern with centralized error handling

---

## 🗄️ Database Architecture (MySQL + Prisma)

The MySQL database contains **29 tables** covering every aspect of productivity and personal growth:

| Model | Description |
|---|---|
| `User` & `UserSetting` | Authenticated users, theme preferences, daily focus & LeetCode targets |
| `Category` | Morning Routine, College, Coding, Dev, Skill Development, Personal, Night Routine |
| `Routine` & `RoutineItem` | Reusable daily schedule templates (e.g. Master Daily Schedule) |
| `Activity` & `ActivityLog` | Scheduled daily activities, status transitions, durations, and logs |
| `Task` & `SubTask` | Priority-based task management with checklist subtasks |
| `Habit` & `HabitLog` | Daily habits, current/longest streaks, and 365-day consistency logs |
| `Subject` & `SubjectTopic` | Computer Fundamentals, OS, DBMS, Computer Networks syllabus checklists |
| `StudySession` | College lecture and lab study timers with revision notes |
| `LeetCodeProblem` & `LeetCodeSession` | Problems attempted/solved across Easy, Medium, Hard with topic tags |
| `DevelopmentTopic` & `DevelopmentSession` | React, Node.js, MySQL, TypeScript, Git progress and dev sessions |
| `Skill` & `SkillSession` | Communication, English, Aptitude, Logical Reasoning, Interview Prep |
| `FocusSession` | 25/5 Pomodoro, 50/10 Deep Work, and Custom focus sessions |
| `DailyReport` & `DailyReflection` | Algorithmic productivity scores, time breakdown, and end-of-day reflections |
| `WeeklyReport` & `MonthlyReport` | Aggregated weekly audits, comparative monthly insights, best/worst days |
| `Note` & `Notification` | Pinned knowledge notes, tags, and in-app streak notifications |

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v22.14.0)
- **MySQL**: 8.0+ running on `localhost:3306`

### 2. Environment Setup
Configure your database connection in `server/.env`:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/lifeos"
JWT_SECRET="your_jwt_secret_key"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

### 3. Database Migration & Seed
Run Prisma migrations and populate 30+ days of realistic data:
```bash
# In /server
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. Running the Application
```bash
# Start Backend (Port 5000)
cd server
npm run dev

# Start Frontend (Port 5173)
cd client
npm run dev
```

Visit: **`http://localhost:5173`**

---

## 🔑 Demo Account
A rich demo account with 30+ days of history is ready out-of-the-box:
- **Email:** `demo@lifeos.app`
- **Password:** `password123`
- Or simply click **"Instant Demo Sign In"** on the login screen.

---

## 🎯 Core Features

1. **Executive Dashboard:** Live KPIs (Today's Progress %, Completed count, Pending count, Algorithmic Productivity Score 84/100, Focus Time, 15-Day Flame Streak 🔥, Weekly overview chart, and Today's timeline preview).
2. **Today Routine Timeline (Heart of LifeOS):**
   - 07:00 AM Wake Up (✓ Completed)
   - 07:30 AM Breakfast (✓ Completed)
   - 09:00 AM – 05:00 PM College Classes (✓ Completed)
   - 10:00 AM Computer Fundamentals (✓ Completed)
   - 05:30 PM – 06:30 PM LeetCode (✓ Completed, 3 Problems Solved)
   - 06:45 PM – 08:15 PM Development (✓ Completed, 1h 30m)
   - 08:30 PM Dinner (✓ Completed)
   - 09:00 PM – 10:00 PM Skill Development (⏳ In Progress)
   - 10:00 PM – 10:30 PM Revision (○ Pending)
   - 10:30 PM Daily Review (○ Pending)
   - 11:00 PM Sleep (○ Pending)
   - **One-Click Fast Completion (○ → ✓):** Instantly persists status to MySQL, updates completion timestamp, re-computes the score, updates streak, and triggers confetti on 100% completion!
3. **Routine Builder:** Create, configure, and reorder master daily schedules with recurring days and auto-population.
4. **Task Management:** Tasks with subtask checklists, priorities (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), and due dates.
5. **Habit Tracker & GitHub-style Heatmap:** Track current/longest streaks with a 150+ day matrix visualization.
6. **LeetCode & DSA Tracker:** Problems solved across Easy/Medium/Hard, topic filters, and solution notes.
7. **Development & Tech Stack:** Track progress across React, Node.js, MySQL, TypeScript, Git, and APIs.
8. **Computer Fundamentals & Subjects:** Syllabus tracking for Computer Fundamentals, Operating Systems, DBMS, and Computer Networks with study session logs.
9. **Skill Development:** Communication, Aptitude, Logical Reasoning, and Interview Prep.
10. **Focus Timer:** Pomodoro 25/5, 50/10, and Custom presets with interactive SVG circular countdown and MySQL logging.
11. **Daily Report & Reflection:** Full time allocation donut chart + 7-question night reflection (Went well, didn't go well, learned, improve tomorrow, biggest achievement, biggest distraction, tomorrow's priority, mood, energy, sleep quality).
12. **Global Command Palette (`Ctrl+K`):** Instant keyboard navigation and search across all entities.
13. **Dark / Light Theme:** Seamless switching persisted to MySQL.

---

## 📡 REST API Endpoints

- `POST /api/auth/register` — Create new user
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/dashboard` — Aggregated KPI metrics, streaks, timeline preview
- `GET /api/today` — Today's routine timeline
- `POST /api/today/activities/:id/complete` — 1-click completion with instant score recalculation
- `PATCH /api/today/activities/:id/status` — Status transition (IN_PROGRESS, SKIPPED, etc.)
- `GET /api/routines` — Routines and template items
- `GET /api/tasks` — Tasks with subtasks
- `GET /api/habits` — Habits and heatmap logs
- `POST /api/habits/:id/toggle` — 1-click check-in for a date
- `GET /api/leetcode` — Problems solved, difficulty stats, topic breakdown
- `GET /api/development` — Tech stack progress and dev sessions
- `GET /api/subjects` — Subjects, topics, and study sessions
- `GET /api/skills` — Skills and practice sessions
- `POST /api/focus` — Save completed Pomodoro session
- `GET /api/reports/daily/:date` — Daily report and reflection
- `POST /api/reports/daily/:date/reflection` — Save reflection answers
- `GET /api/analytics` — Recharts series and system insights
- `GET /api/search?q=...` — Ctrl+K global search