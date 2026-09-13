# 🌟 LifeOS — Personal Routine, Study & Productivity Tracker

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.11-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

> **LifeOS** is a full-stack personal routine, engineering study, algorithmic LeetCode tracker, and productivity command center designed around a disciplined daily mastery loop:
> ### **PLAN ➔ DO ➔ TRACK ➔ REVIEW ➔ IMPROVE**

---

## 📸 Key Highlights

* 📅 **Today's Routine Timeline**: Interactive 1-click completion (`○` ➔ `✓`) with dynamic productivity scoring calculated in real time directly from MySQL.
* 💻 **Live LeetCode Platform Sync**: Directly connected to LeetCode's public GraphQL API for **`@Anshu2505`** (184 Solved • 57d Streak 🔥 • Rank #934,282 • Live Recent Submissions Feed).
* 📚 **Subjects & Topics Manager**: Computer Fundamentals, OS, DBMS, and Computer Networks syllabus checklists with instant add, delete, and click-to-cycle status in MySQL.
* 🔥 **Habits & Consistency Heatmap**: GitHub-style activity matrix tracking 150+ days of habit execution and real streaks.
* ⏱️ **Focus Timer (Pomodoro)**: 25/5, 50/10, and Custom deep-work timers with circular SVG countdown and session persistence.
* 📈 **Analytics & Reports**: 30-day productivity score curve, category time distribution donut charts, and automated daily audits.
* 🌙 **Night Reflection Form**: Structured evening self-review tracking achievements, learnings, mood, and sleep quality.
* 🔍 **Global Command Palette (`Ctrl + K`)**: Instant search across routines, tasks, problems, and notes.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client["React 18 + TypeScript + Vite + Tailwind CSS"]
    API["Express.js + TypeScript REST API (:5000)"]
    Auth["JWT Auth + bcryptjs (10 rounds)"]
    Engine["Algorithmic Productivity Scoring Engine"]
    LeetSync["LeetCode Official GraphQL Sync Service"]
    Prisma["Prisma ORM Client"]
    MySQL[("MySQL 8.0 Database (29 Tables)")]

    Client -->|HTTP / REST with JWT| API
    API --> Auth
    API --> Engine
    API --> LeetSync
    LeetSync -->|Public GraphQL| LeetCodePlatform["LeetCode.com API"]
    Engine --> Prisma
    Prisma --> MySQL
```

---

## 📂 Project Structure

```text
lifeos/
├── client/                     # React 18 + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── api/                # API client with JWT interceptor & VITE_API_URL support
│   │   ├── components/         # Layout, Header, Sidebar, CommandPalette, Modals
│   │   ├── context/            # AuthContext & ThemeContext
│   │   ├── pages/              # Dashboard, Today, LeetCode, Subjects, Habits, Focus, etc.
│   │   └── types/              # TypeScript schemas
│   ├── vercel.json             # SPA routing rewrite rules for Vercel
│   └── vite.config.ts          # Vite build & proxy configuration
│
├── server/                     # Node.js + Express + Prisma REST API
│   ├── prisma/
│   │   ├── schema.prisma       # 29 MySQL tables (User, Routine, Habit, LeetCode, etc.)
│   │   └── seed.ts             # Realistic 30-day dataset seeding script
│   ├── src/
│   │   ├── middleware/         # JWT authentication, Zod validation, error handler
│   │   ├── routes/             # REST endpoints (auth, dashboard, today, leetcode, etc.)
│   │   ├── services/           # LeetCodeSyncService, ProductivityEngine, DashboardService
│   │   └── prisma.ts           # Prisma client singleton
│   └── tsconfig.json
│
├── .gitignore                  # Production-safe gitignore (excludes .env & node_modules)
├── .env.example                # Environment variables template
└── README.md                   # Repository documentation
```

---

## ⚡ Quick Start (Local Setup)

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v22.14.0)
- **MySQL**: 8.0+ running on port `3306`
- **Git**: Installed

### 2. Clone the Repository
```bash
git clone https://github.com/Anshu2509/lifeos.git
cd lifeos
```

### 3. Setup Server Environment
Create `server/.env`:
```env
DATABASE_URL="mysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/lifeos"
JWT_SECRET="your_secure_jwt_secret"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

### 4. Migrate & Seed Database
```bash
cd server
npm install
npx prisma db push
npx tsx prisma/seed.ts
```

### 5. Setup Client & Run
```bash
# In terminal 1: Start Backend (Port 5000)
cd server
npm run dev

# In terminal 2: Start Frontend (Port 5173)
cd client
npm install
npm run dev
```

Open your browser at: **`http://localhost:5173`**

---

## 🚀 Deployment Guide

### Deploying Frontend to Vercel
1. Import the `lifeos` repository on **[Vercel](https://vercel.com/)**.
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite**.
4. Set Environment Variable:
   - `VITE_API_URL` = `https://your-backend-api.onrender.com` (or your deployed server URL).
5. Click **Deploy**. `client/vercel.json` ensures seamless Single Page Application (SPA) routing.

### Deploying Backend & Database
1. **Database**: Spin up a free MySQL instance on **[Aiven for MySQL](https://aiven.io/)** or **[TiDB Cloud](https://tidbcloud.com/)**.
2. **Backend**: Deploy `server/` to **[Render](https://render.com/)** or **[Railway](https://railway.app/)** with `DATABASE_URL` pointing to your cloud MySQL instance.

---

## 👨‍💻 Author

**Anshu Raj**  
- **GitHub**: [@Anshu2509](https://github.com/Anshu2509)  
- **LeetCode**: [@Anshu2505](https://leetcode.com/u/Anshu2505)  
- **LinkedIn**: [Anshu Raj](https://www.linkedin.com/in/anshu-raj-687a46277/)  
- **Email**: ar6550307@gmail.com  

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
