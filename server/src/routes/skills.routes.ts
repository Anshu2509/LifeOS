import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const skills = await prisma.skill.findMany({
      where: { userId: req.user!.id },
      include: {
        sessions: { orderBy: { date: 'desc' }, take: 5 }
      }
    });
    res.json({ success: true, skills });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { name, category, weeklyGoalMinutes, monthlyGoalMinutes, icon } = req.body;
    const skill = await prisma.skill.create({
      data: {
        userId: req.user!.id,
        name,
        category: category || 'General',
        weeklyGoalMinutes: parseInt(weeklyGoalMinutes) || 120,
        monthlyGoalMinutes: parseInt(monthlyGoalMinutes) || 500,
        icon: icon || 'Sparkles'
      }
    });
    res.status(201).json({ success: true, skill });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/sessions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { durationMinutes, topicsCovered, notes, date } = req.body;
    const dateStr = date || new Date().toISOString().split('T')[0];
    const duration = parseInt(durationMinutes) || 45;

    const session = await prisma.skillSession.create({
      data: {
        userId: req.user!.id,
        skillId: (req.params.id as string),
        durationMinutes: duration,
        topicsCovered,
        notes,
        date: dateStr
      }
    });

    await prisma.skill.update({
      where: { id: (req.params.id as string) },
      data: {
        totalInvestedMinutes: { increment: duration },
        currentStreak: { increment: 1 }
      }
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
});

export default router;