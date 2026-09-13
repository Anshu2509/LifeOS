import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const topics = await prisma.developmentTopic.findMany({
      where: { userId: req.user!.id },
      orderBy: { progress: 'desc' }
    });

    const sessions = await prisma.developmentSession.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'desc' },
      take: 20
    });

    const totalDevMinutes = topics.reduce((acc, t) => acc + t.totalMinutes, 0);

    res.json({
      success: true,
      stats: {
        totalHours: +(totalDevMinutes / 60).toFixed(1),
        technologiesCount: topics.length,
        masteredCount: topics.filter(t => t.status === 'MASTERED').length
      },
      topics,
      sessions
    });
  } catch (error) {
    next(error);
  }
});

router.post('/topics', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { technology, progress, status } = req.body;
    const topic = await prisma.developmentTopic.upsert({
      where: { userId_technology: { userId: req.user!.id, technology } },
      create: {
        userId: req.user!.id,
        technology,
        progress: parseInt(progress) || 0,
        status: status || 'IN_PROGRESS'
      },
      update: {
        progress: parseInt(progress),
        status
      }
    });
    res.json({ success: true, topic });
  } catch (error) {
    next(error);
  }
});

router.post('/sessions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { technology, topicCovered, durationMinutes, date, notes } = req.body;
    const dateStr = date || new Date().toISOString().split('T')[0];
    const duration = parseInt(durationMinutes) || 60;

    const session = await prisma.developmentSession.create({
      data: {
        userId: req.user!.id,
        technology,
        topicCovered,
        durationMinutes: duration,
        date: dateStr,
        notes
      }
    });

    // Increment topic total minutes
    await prisma.developmentTopic.updateMany({
      where: { userId: req.user!.id, technology },
      data: { totalMinutes: { increment: duration } }
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
});

export default router;