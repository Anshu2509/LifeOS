import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';
import { TopicStatus } from '@prisma/client';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const subjects = await prisma.subject.findMany({
      where: { userId: req.user!.id },
      include: {
        topics: { orderBy: { order: 'asc' } },
        studySessions: { orderBy: { date: 'desc' }, take: 5 }
      }
    });
    res.json({ success: true, subjects });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { name, code, description, icon } = req.body;
    const subject = await prisma.subject.create({
      data: {
        userId: req.user!.id,
        name,
        code,
        description,
        icon: icon || 'BookOpen'
      }
    });
    res.status(201).json({ success: true, subject });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/topics', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, status } = req.body;
    const count = await prisma.subjectTopic.count({ where: { subjectId: (req.params.id as string) } });
    const topic = await prisma.subjectTopic.create({
      data: {
        subjectId: (req.params.id as string),
        title,
        status: (status as TopicStatus) || TopicStatus.NOT_STARTED,
        order: count + 1
      }
    });

    // Recalculate subject progress percentage
    const allTopics = await prisma.subjectTopic.findMany({ where: { subjectId: (req.params.id as string) } });
    const completed = allTopics.filter(t => t.status === TopicStatus.COMPLETED).length;
    const progress = Math.round((completed / allTopics.length) * 100);

    await prisma.subject.update({
      where: { id: (req.params.id as string) },
      data: { progressPercentage: progress }
    });

    res.status(201).json({ success: true, topic });
  } catch (error) {
    next(error);
  }
});

router.patch('/topics/:topicId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status, notes } = req.body;
    const topic = await prisma.subjectTopic.update({
      where: { id: (req.params.topicId as string) },
      data: {
        status: status as TopicStatus,
        notes
      }
    });

    // Update subject progress
    const allTopics = await prisma.subjectTopic.findMany({ where: { subjectId: topic.subjectId } });
    const completed = allTopics.filter(t => t.status === TopicStatus.COMPLETED).length;
    const progress = Math.round((completed / allTopics.length) * 100);

    await prisma.subject.update({
      where: { id: topic.subjectId },
      data: { progressPercentage: progress }
    });

    res.json({ success: true, topic, progressPercentage: progress });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/sessions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { topicId, durationMinutes, notes, date } = req.body;
    const dateStr = date || new Date().toISOString().split('T')[0];
    const duration = parseInt(durationMinutes) || 45;

    const session = await prisma.studySession.create({
      data: {
        userId: req.user!.id,
        subjectId: (req.params.id as string),
        topicId: topicId || null,
        durationMinutes: duration,
        notes,
        date: dateStr
      }
    });

    await prisma.subject.update({
      where: { id: (req.params.id as string) },
      data: { totalTimeMinutes: { increment: duration } }
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
});

// Delete Subject
router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const subjectId = req.params.id as string;
    const existing = await prisma.subject.findFirst({
      where: { id: subjectId, userId: req.user!.id }
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Subject not found' });
      return;
    }

    // Cascade delete topics & sessions
    await prisma.subjectTopic.deleteMany({ where: { subjectId } });
    await prisma.studySession.deleteMany({ where: { subjectId } });
    await prisma.subject.delete({ where: { id: subjectId } });

    res.json({ success: true, message: 'Subject deleted successfully from MySQL' });
  } catch (error) {
    next(error);
  }
});

// Delete Topic
router.delete('/topics/:topicId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const topicId = req.params.topicId as string;
    const topic = await prisma.subjectTopic.findUnique({
      where: { id: topicId }
    });

    if (!topic) {
      res.status(404).json({ success: false, message: 'Topic not found' });
      return;
    }

    const subjectId = topic.subjectId;
    await prisma.subjectTopic.delete({ where: { id: topicId } });

    // Recalculate subject progress
    const remainingTopics = await prisma.subjectTopic.findMany({ where: { subjectId } });
    const completed = remainingTopics.filter(t => t.status === TopicStatus.COMPLETED).length;
    const progress = remainingTopics.length > 0 ? Math.round((completed / remainingTopics.length) * 100) : 0;

    await prisma.subject.update({
      where: { id: subjectId },
      data: { progressPercentage: progress }
    });

    res.json({ success: true, message: 'Topic deleted from MySQL', progressPercentage: progress });
  } catch (error) {
    next(error);
  }
});

export default router;