import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/error';

// Import routes
import authRoutes from './routes/auth.routes';
import dashboardRoutes from './routes/dashboard.routes';
import todayRoutes from './routes/today.routes';
import routinesRoutes from './routes/routines.routes';
import tasksRoutes from './routes/tasks.routes';
import habitsRoutes from './routes/habits.routes';
import goalsRoutes from './routes/goals.routes';
import leetcodeRoutes from './routes/leetcode.routes';
import devRoutes from './routes/dev.routes';
import subjectsRoutes from './routes/subjects.routes';
import skillsRoutes from './routes/skills.routes';
import focusRoutes from './routes/focus.routes';
import reportsRoutes from './routes/reports.routes';
import analyticsRoutes from './routes/analytics.routes';
import calendarRoutes from './routes/calendar.routes';
import notesRoutes from './routes/notes.routes';
import notificationsRoutes from './routes/notifications.routes';
import searchRoutes from './routes/search.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'LifeOS API',
    database: 'MySQL 8.0',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/today', todayRoutes);
app.use('/api/routines', routinesRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/habits', habitsRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/leetcode', leetcodeRoutes);
app.use('/api/development', devRoutes);
app.use('/api/subjects', subjectsRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/search', searchRoutes);

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 LifeOS Server running on http://localhost:${PORT}`);
  console.log(`📊 Connected to MySQL via Prisma ORM`);
});

export default app;