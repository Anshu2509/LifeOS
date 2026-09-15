import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const goals = await prisma.goal.findMany({
      where: { userId: req.user!.id },
      include: { progress: { orderBy: { recordedAt: 'desc' }, take: 10 } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, goals });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, type, targetValue, unit, deadline, category } = req.body;
    const goal = await prisma.goal.create({
      data: {
        userId: req.user!.id,
        title,
        description,
        type: type || 'DAILY',
        targetValue: parseFloat(targetValue) || 1.0,
        currentValue: 0.0,
        unit: unit || 'units',
        deadline,
        category
      }
    });
    res.status(201).json({ success: true, goal });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/progress', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { increment, note } = req.body;
    const inc = parseFloat(increment) || 1.0;

    const goal = await prisma.goal.findUnique({ where: { id: (req.params.id as string) } });
    if (!goal) {
      res.status(404).json({ success: false, message: 'Goal not found' });
      return;
    }

    const updated = await prisma.goal.update({
      where: { id: (req.params.id as string) },
      data: {
        currentValue: goal.currentValue + inc,
        isCompleted: (goal.currentValue + inc) >= goal.targetValue,
        progress: {
          create: { increment: inc, note }
        }
      },
      include: { progress: { take: 5, orderBy: { recordedAt: 'desc' } } }
    });

    res.json({ success: true, goal: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const id = req.params.id as string;
    await prisma.goalProgress.deleteMany({ where: { goalId: id } });
    await prisma.goal.deleteMany({ where: { id, userId: req.user!.id } });
    res.json({ success: true, message: 'Goal deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;