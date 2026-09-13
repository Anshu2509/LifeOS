import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const yearMonth = (req.query.month as string) || new Date().toISOString().substring(0, 7);

    const [activities, tasks, habitLogs, focusSessions, reports] = await Promise.all([
      prisma.activity.findMany({
        where: { userId: req.user!.id, scheduledDate: { startsWith: yearMonth } },
        include: { category: true }
      }),
      prisma.task.findMany({
        where: { userId: req.user!.id, dueDate: { startsWith: yearMonth } }
      }),
      prisma.habitLog.findMany({
        where: { habit: { userId: req.user!.id }, date: { startsWith: yearMonth } },
        include: { habit: true }
      }),
      prisma.focusSession.findMany({
        where: {
          userId: req.user!.id,
          startedAt: {
            gte: new Date(`${yearMonth}-01T00:00:00`),
            lte: new Date(`${yearMonth}-31T23:59:59`)
          }
        },
        include: { category: true }
      }),
      prisma.dailyReport.findMany({
        where: { userId: req.user!.id, date: { startsWith: yearMonth } }
      })
    ]);

    res.json({
      success: true,
      month: yearMonth,
      activities,
      tasks,
      habitLogs,
      focusSessions,
      reports
    });
  } catch (error) {
    next(error);
  }
});

export default router;