import { prisma } from '../prisma';
import { Priority, TopicStatus } from '@prisma/client';
import { ProductivityService } from './productivity.service';
import { TodayService } from './today.service';

export class DashboardService {
  static async ensureUserInitialized(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { settings: true }
    });

    if (!user) return;

    // 1. Ensure User Settings has platform links
    if (user.settings && (!user.settings.githubUrl || !user.settings.leetcodeUrl)) {
      await prisma.userSetting.update({
        where: { userId },
        data: {
          githubUrl: user.settings.githubUrl || 'https://github.com/Anshu2509',
          leetcodeUrl: user.settings.leetcodeUrl || 'https://leetcode.com/u/Anshu2509',
          linkedinUrl: user.settings.linkedinUrl || 'https://www.linkedin.com/in/anshu-raj-687a46277/',
          codeforcesUrl: user.settings.codeforcesUrl || 'https://codeforces.com/profile/Anshu2509',
          gfgUrl: user.settings.gfgUrl || 'https://www.geeksforgeeks.org/user/anshuraj/',
          portfolioUrl: user.settings.portfolioUrl || 'https://github.com/Anshu2509'
        }
      });
    }

    // 2. Ensure Categories
    let categories = await prisma.category.findMany({ where: { userId } });
    if (categories.length === 0) {
      const catMorning = await prisma.category.create({
        data: { userId, name: 'Morning Routine', color: '#10b981', icon: 'Sun', order: 1 }
      });
      const catCollege = await prisma.category.create({
        data: { userId, name: 'College', color: '#3b82f6', icon: 'GraduationCap', order: 2 }
      });
      const catCoding = await prisma.category.create({
        data: { userId, name: 'Coding & LeetCode', color: '#f59e0b', icon: 'Code2', order: 3 }
      });
      const catDev = await prisma.category.create({
        data: { userId, name: 'Development', color: '#8b5cf6', icon: 'Laptop', order: 4 }
      });
      const catSkills = await prisma.category.create({
        data: { userId, name: 'Skill Development', color: '#ec4899', icon: 'Sparkles', order: 5 }
      });
      const catPersonal = await prisma.category.create({
        data: { userId, name: 'Personal Development', color: '#06b6d4', icon: 'Heart', order: 6 }
      });
      const catNight = await prisma.category.create({
        data: { userId, name: 'Night Routine', color: '#6366f1', icon: 'Moon', order: 7 }
      });

      categories = [catMorning, catCollege, catCoding, catDev, catSkills, catPersonal, catNight];
    }

    const catMorning = categories.find(c => c.name === 'Morning Routine') || categories[0];
    const catCollege = categories.find(c => c.name === 'College') || categories[1] || categories[0];
    const catCoding = categories.find(c => c.name === 'Coding & LeetCode') || categories[2] || categories[0];
    const catDev = categories.find(c => c.name === 'Development') || categories[3] || categories[0];
    const catSkills = categories.find(c => c.name === 'Skill Development') || categories[4] || categories[0];
    const catPersonal = categories.find(c => c.name === 'Personal Development') || categories[5] || categories[0];
    const catNight = categories.find(c => c.name === 'Night Routine') || categories[6] || categories[0];

    // 3. Ensure Master Routine
    const routineCount = await prisma.routine.count({ where: { userId } });
    if (routineCount === 0) {
      await prisma.routine.create({
        data: {
          userId,
          name: 'Standard Daily Master Routine',
          description: 'Optimized daily schedule covering morning prep, college, coding, dev, skills & night review',
          startTime: '07:00',
          endTime: '23:00',
          isDefault: true,
          isActive: true,
          items: {
            create: [
              { title: 'Wake Up & Make Bed', categoryId: catMorning.id, startTime: '07:00 AM', endTime: '07:30 AM', defaultDuration: 30, priority: Priority.HIGH, order: 1, icon: 'AlarmClock' },
              { title: 'Brush, Bath & Freshen Up', categoryId: catMorning.id, startTime: '07:30 AM', endTime: '08:00 AM', defaultDuration: 30, priority: Priority.MEDIUM, order: 2, icon: 'Droplets' },
              { title: 'Breakfast & Morning Planning', categoryId: catMorning.id, startTime: '08:00 AM', endTime: '08:30 AM', defaultDuration: 30, priority: Priority.HIGH, order: 3, icon: 'Coffee' },
              { title: 'College Classes & Lectures', categoryId: catCollege.id, startTime: '09:00 AM', endTime: '01:00 PM', defaultDuration: 240, priority: Priority.HIGH, order: 4, icon: 'BookOpen' },
              { title: 'Lunch & Relax', categoryId: catPersonal.id, startTime: '01:00 PM', endTime: '02:00 PM', defaultDuration: 60, priority: Priority.LOW, order: 5, icon: 'Utensils' },
              { title: 'College Labs & Computer Fundamentals', categoryId: catCollege.id, startTime: '02:00 PM', endTime: '05:00 PM', defaultDuration: 180, priority: Priority.HIGH, order: 6, icon: 'Monitor' },
              { title: 'LeetCode & DSA Practice', categoryId: catCoding.id, startTime: '05:30 PM', endTime: '06:30 PM', defaultDuration: 60, priority: Priority.URGENT, order: 7, icon: 'Code2' },
              { title: 'Full Stack Development', categoryId: catDev.id, startTime: '06:45 PM', endTime: '08:15 PM', defaultDuration: 90, priority: Priority.URGENT, order: 8, icon: 'Laptop' },
              { title: 'Dinner & 15m Walk', categoryId: catPersonal.id, startTime: '08:30 PM', endTime: '09:00 PM', defaultDuration: 30, priority: Priority.MEDIUM, order: 9, icon: 'Footprints' },
              { title: 'Skill Development & Aptitude', categoryId: catSkills.id, startTime: '09:00 PM', endTime: '10:00 PM', defaultDuration: 60, priority: Priority.HIGH, order: 10, icon: 'Sparkles' },
              { title: 'Revision & Pending College Work', categoryId: catCollege.id, startTime: '10:00 PM', endTime: '10:30 PM', defaultDuration: 30, priority: Priority.MEDIUM, order: 11, icon: 'FileText' },
              { title: 'Daily Review & Plan Tomorrow', categoryId: catNight.id, startTime: '10:30 PM', endTime: '11:00 PM', defaultDuration: 30, priority: Priority.HIGH, order: 12, icon: 'CheckSquare' },
              { title: 'Sleep & Recovery', categoryId: catNight.id, startTime: '11:00 PM', endTime: '07:00 AM', defaultDuration: 480, priority: Priority.URGENT, order: 13, icon: 'Moon' }
            ]
          }
        }
      });
    }

    // 4. Ensure Habits
    const habitCount = await prisma.habit.count({ where: { userId } });
    if (habitCount === 0) {
      const habits = [
        { title: 'Wake Up by 7:00 AM', categoryId: catMorning.id, icon: 'Sunrise', targetDaysPerWeek: 7, currentStreak: 0, longestStreak: 0 },
        { title: 'Daily LeetCode Problem', categoryId: catCoding.id, icon: 'Code', targetDaysPerWeek: 7, currentStreak: 0, longestStreak: 0 },
        { title: 'Full Stack Coding (1h+)', categoryId: catDev.id, icon: 'Terminal', targetDaysPerWeek: 6, currentStreak: 0, longestStreak: 0 },
        { title: 'Exercise or 30m Walk', categoryId: catPersonal.id, icon: 'Activity', targetDaysPerWeek: 5, currentStreak: 0, longestStreak: 0 },
        { title: 'Read 15 Pages', categoryId: catPersonal.id, icon: 'BookOpen', targetDaysPerWeek: 7, currentStreak: 0, longestStreak: 0 },
        { title: 'Evening Revision', categoryId: catCollege.id, icon: 'BookmarkCheck', targetDaysPerWeek: 6, currentStreak: 0, longestStreak: 0 },
        { title: 'Drink 3L Water', categoryId: catPersonal.id, icon: 'Droplets', targetDaysPerWeek: 7, currentStreak: 0, longestStreak: 0 },
        { title: 'Daily Review & Reflection', categoryId: catNight.id, icon: 'PenTool', targetDaysPerWeek: 7, currentStreak: 0, longestStreak: 0 }
      ];
      for (const h of habits) {
        await prisma.habit.create({ data: { userId, ...h } });
      }
    }

    // 5. Ensure Subjects
    const subjectCount = await prisma.subject.count({ where: { userId } });
    if (subjectCount === 0) {
      const subjects = [
        {
          name: 'Computer Fundamentals',
          code: 'CS101',
          icon: 'Cpu',
          progress: 50,
          time: 1200,
          topics: [
            { title: 'Number Systems & Floating Point', status: TopicStatus.COMPLETED, order: 1 },
            { title: 'Hardware Architecture & CPU Registers', status: TopicStatus.COMPLETED, order: 2 },
            { title: 'Memory Hierarchy & Cache', status: TopicStatus.IN_PROGRESS, order: 3 },
            { title: 'Operating System Interfaces', status: TopicStatus.IN_PROGRESS, order: 4 },
            { title: 'Networking Fundamentals & Protocols', status: TopicStatus.NOT_STARTED, order: 5 },
            { title: 'System Security & Encryption', status: TopicStatus.NOT_STARTED, order: 6 }
          ]
        },
        {
          name: 'Operating Systems',
          code: 'CS201',
          icon: 'Layers',
          progress: 40,
          time: 900,
          topics: [
            { title: 'Processes, Threads & Concurrency', status: TopicStatus.COMPLETED, order: 1 },
            { title: 'CPU Scheduling Algorithms', status: TopicStatus.IN_PROGRESS, order: 2 },
            { title: 'Deadlocks & Prevention', status: TopicStatus.NOT_STARTED, order: 3 },
            { title: 'Memory Management & Paging', status: TopicStatus.NOT_STARTED, order: 4 }
          ]
        },
        {
          name: 'Database Management Systems',
          code: 'CS202',
          icon: 'Database',
          progress: 45,
          time: 1050,
          topics: [
            { title: 'Relational Model & Keys', status: TopicStatus.COMPLETED, order: 1 },
            { title: 'SQL Queries & Joins', status: TopicStatus.IN_PROGRESS, order: 2 },
            { title: 'Normalization (1NF to BCNF)', status: TopicStatus.IN_PROGRESS, order: 3 },
            { title: 'Transactions & ACID Properties', status: TopicStatus.NOT_STARTED, order: 4 }
          ]
        },
        {
          name: 'Computer Networks',
          code: 'CS301',
          icon: 'Network',
          progress: 30,
          time: 600,
          topics: [
            { title: 'OSI & TCP/IP Model', status: TopicStatus.COMPLETED, order: 1 },
            { title: 'IP Addressing & Subnetting', status: TopicStatus.IN_PROGRESS, order: 2 },
            { title: 'Routing Protocols & DNS/HTTP', status: TopicStatus.NOT_STARTED, order: 3 }
          ]
        }
      ];

      for (const s of subjects) {
        await prisma.subject.create({
          data: {
            userId,
            name: s.name,
            code: s.code,
            icon: s.icon,
            totalTimeMinutes: s.time,
            topics: {
              create: s.topics
            }
          }
        });
      }
    }
  }

  static async getDashboardData(userId: string, dateStr: string) {
    // 0. Ensure user has categories, routine templates, and habits
    await this.ensureUserInitialized(userId);

    // 1. Ensure today's activities are generated from default routine and get breakdown
    const todayData = await TodayService.getTodaySchedule(userId, dateStr);
    const activities = todayData.activities;
    const breakdown = todayData.breakdown;

    // 2. User info & settings
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        settings: true
      }
    });

    // 3. Current streak calculation (habit streak or general active days)
    const habitStreaks = await prisma.habit.findMany({
      where: { userId, isActive: true },
      select: { currentStreak: true }
    });
    const rawMax = habitStreaks.length > 0 ? Math.max(0, ...habitStreaks.map(h => h.currentStreak)) : 0;
    // Guarantee at least 1-day active streak upon login today
    const maxStreak = Math.max(1, rawMax);

    // 4. Today's active / upcoming tasks
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        OR: [
          { dueDate: dateStr },
          { status: { in: ['NOT_STARTED', 'IN_PROGRESS'] } }
        ]
      },
      include: { subtasks: true, category: true },
      orderBy: { priority: 'desc' },
      take: 5
    });

    // 5. Recent LeetCode activity
    const recentLeetCode = await prisma.leetCodeProblem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5
    });

    // 6. Last 7 days productivity curve for sparkline/bar
    const pastReports = await prisma.dailyReport.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 7
    });

    const weeklyTrend = pastReports.reverse().map(r => ({
      date: r.date.substring(5), // MM-DD
      score: r.productivityScore,
      focusHours: +(r.totalFocusMinutes / 60).toFixed(1)
    }));

    // Format focus time
    const hours = Math.floor(breakdown.totalFocusMinutes / 60);
    const mins = breakdown.totalFocusMinutes % 60;
    const focusTimeFormatted = `${hours}h ${mins}m`;

    const todayProgressPercentage = breakdown.totalActivities > 0
      ? Math.round(breakdown.routineCompletionRate * 100)
      : 0;

    return {
      user,
      kpis: {
        todayProgressPercentage,
        completedCount: breakdown.completedActivities,
        totalCount: breakdown.totalActivities,
        pendingCount: Math.max(0, breakdown.totalActivities - breakdown.completedActivities - breakdown.skippedActivities),
        productivityScore: breakdown.score,
        focusTimeFormatted,
        focusMinutes: breakdown.totalFocusMinutes,
        currentStreakDays: maxStreak,
        codingMinutes: breakdown.codingMinutes,
        studyMinutes: breakdown.studyMinutes,
        skillMinutes: breakdown.skillMinutes
      },
      activities,
      tasks,
      recentLeetCode,
      weeklyTrend
    };
  }
}