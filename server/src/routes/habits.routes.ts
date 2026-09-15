import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.user!.id },
      include: {
        category: true,
        logs: {
          orderBy: { date: 'desc' },
          take: 365
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    // Generate yearly heatmap grid (all days of current year / past 365 days)
    const allLogs = await prisma.habitLog.findMany({
      where: { habit: { userId: req.user!.id } },
      select: { date: true, isCompleted: true }
    });

    const dateCounts: Record<string, number> = {};
    for (const log of allLogs) {
      if (log.isCompleted) {
        dateCounts[log.date] = (dateCounts[log.date] || 0) + 1;
      }
    }

    const heatmapData = Object.entries(dateCounts).map(([date, count]) => ({
      date,
      count,
      level: Math.min(4, count)
    }));

    res.json({ success: true, habits, heatmapData });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, icon, targetDaysPerWeek } = req.body;
    const habit = await prisma.habit.create({
      data: {
        userId: req.user!.id,
        title,
        description,
        categoryId: categoryId || null,
        icon: icon || 'Activity',
        targetDaysPerWeek: targetDaysPerWeek || 7
      },
      include: { category: true }
    });
    res.status(201).json({ success: true, habit });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/toggle', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const habitId = (req.params.id as string);
    const dateStr = (req.body.date as string) || new Date().toISOString().split('T')[0];

    const existingLog = await prisma.habitLog.findUnique({
      where: { habitId_date: { habitId, date: dateStr } }
    });

    let isCompleted = true;
    if (existingLog) {
      isCompleted = !existingLog.isCompleted;
      await prisma.habitLog.update({
        where: { id: existingLog.id },
        data: { isCompleted }
      });
    } else {
      await prisma.habitLog.create({
        data: { habitId, date: dateStr, isCompleted: true }
      });
    }

    // Recalculate streak
    const logs = await prisma.habitLog.findMany({
      where: { habitId, isCompleted: true },
      orderBy: { date: 'desc' }
    });

    let currentStreak = 0;
    const checkDate = new Date();
    for (let i = 0; i < logs.length; i++) {
      const logD = logs[i].date;
      const expectedD = new Date(checkDate.getTime() - i * 86400000).toISOString().split('T')[0];
      if (logD === expectedD) {
        currentStreak++;
      } else {
        break;
      }
    }

    const habit = await prisma.habit.update({
      where: { id: habitId },
      data: {
        currentStreak,
        longestStreak: Math.max(currentStreak, (await prisma.habit.findUnique({ where: { id: habitId } }))?.longestStreak || 0)
      }
    });

    res.json({ success: true, habit, isCompleted, date: dateStr });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const id = req.params.id as string;
    await prisma.habitLog.deleteMany({ where: { habitId: id } });
    await prisma.habit.deleteMany({ where: { id, userId: req.user!.id } });
    res.json({ success: true, message: 'Habit deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;