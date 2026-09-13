import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';
import { FocusMode } from '@prisma/client';
import { ProductivityService } from '../services/productivity.service';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const sessions = await prisma.focusSession.findMany({
      where: { userId: req.user!.id },
      include: { category: true, activity: true, task: true },
      orderBy: { startedAt: 'desc' },
      take: 50
    });

    const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);

    res.json({
      success: true,
      stats: {
        totalMinutes,
        totalHours: +(totalMinutes / 60).toFixed(1),
        completedSessions: sessions.filter(s => s.completed).length
      },
      sessions
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { mode, durationMinutes, categoryId, activityId, taskId, interruptions, notes } = req.body;
    const duration = parseInt(durationMinutes) || 25;
    const now = new Date();
    const startedAt = new Date(now.getTime() - duration * 60000);

    const session = await prisma.focusSession.create({
      data: {
        userId: req.user!.id,
        mode: (mode as FocusMode) || FocusMode.POMODORO_25_5,
        durationMinutes: duration,
        categoryId: categoryId || null,
        activityId: activityId || null,
        taskId: taskId || null,
        interruptions: parseInt(interruptions) || 0,
        completed: true,
        startedAt,
        endedAt: now,
        notes
      },
      include: { category: true }
    });

    // Recompute productivity score for today
    const dateStr = now.toISOString().split('T')[0];
    await ProductivityService.calculateForDate(req.user!.id, dateStr);

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
});

export default router;