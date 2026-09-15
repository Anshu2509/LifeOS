import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { TodayService } from '../services/today.service';
import { prisma } from '../prisma';
import { ActivityStatus, Priority } from '@prisma/client';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const todayStr = (req.query.date as string) || new Date().toISOString().split('T')[0];
    const data = await TodayService.getTodaySchedule(req.user!.id, todayStr);
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
});

router.post('/activities/:id/complete', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { actualDuration, notes } = req.body;
    const result = await TodayService.completeActivity(req.user!.id, (req.params.id as string), actualDuration, notes);
    res.json({ success: true, message: 'Activity completed successfully', ...result });
  } catch (error) {
    next(error);
  }
});

router.patch('/activities/:id/status', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status, actualDuration, notes } = req.body;
    const result = await TodayService.updateActivityStatus(req.user!.id, (req.params.id as string), status as ActivityStatus, actualDuration, notes);
    res.json({ success: true, message: `Status updated to ${status}`, ...result });
  } catch (error) {
    next(error);
  }
});

router.post('/activities', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, startTime, endTime, expectedDuration, priority, scheduledDate, notes, icon } = req.body;
    const dateStr = scheduledDate || new Date().toISOString().split('T')[0];

    const count = await prisma.activity.count({ where: { userId: req.user!.id, scheduledDate: dateStr } });

    const activity = await prisma.activity.create({
      data: {
        userId: req.user!.id,
        title,
        description,
        categoryId: categoryId || null,
        startTime: startTime || '09:00 AM',
        endTime: endTime || '10:00 AM',
        expectedDuration: expectedDuration || 60,
        actualDuration: 0,
        priority: (priority as Priority) || Priority.MEDIUM,
        status: ActivityStatus.NOT_STARTED,
        scheduledDate: dateStr,
        notes,
        icon,
        order: count + 1
      },
      include: { category: true }
    });

    res.status(201).json({ success: true, activity });
  } catch (error) {
    next(error);
  }
});

router.put('/activities/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, startTime, endTime, expectedDuration, actualDuration, priority, notes, icon } = req.body;

    const activity = await prisma.activity.update({
      where: { id: (req.params.id as string) },
      data: {
        title,
        description,
        categoryId,
        startTime,
        endTime,
        expectedDuration,
        actualDuration,
        priority,
        notes,
        icon
      },
      include: { category: true }
    });

    res.json({ success: true, activity });
  } catch (error) {
    next(error);
  }
});

router.delete('/activities/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const id = req.params.id as string;
    await prisma.activityLog.deleteMany({
      where: { activityId: id }
    });
    await prisma.activity.deleteMany({
      where: { id, userId: req.user!.id }
    });
    res.json({ success: true, message: 'Activity deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;