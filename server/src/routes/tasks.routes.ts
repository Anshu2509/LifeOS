import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';
import { TaskStatus } from '@prisma/client';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.user!.id },
      include: { subtasks: true, category: true },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }]
    });
    res.json({ success: true, tasks });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, priority, dueDate, estimatedDuration, subtasks, notes, tags } = req.body;
    const task = await prisma.task.create({
      data: {
        userId: req.user!.id,
        title,
        description,
        categoryId: categoryId || null,
        priority: priority || 'MEDIUM',
        dueDate,
        estimatedDuration: estimatedDuration || 30,
        notes,
        tags,
        subtasks: {
          create: (subtasks || []).map((s: string) => ({ title: s, isCompleted: false }))
        }
      },
      include: { subtasks: true, category: true }
    });
    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, priority, dueDate, estimatedDuration, actualDuration, status, notes, tags } = req.body;
    const task = await prisma.task.update({
      where: { id: (req.params.id as string) },
      data: {
        title,
        description,
        categoryId,
        priority,
        dueDate,
        estimatedDuration,
        actualDuration,
        status,
        completedAt: status === 'COMPLETED' ? new Date() : (status === 'NOT_STARTED' ? null : undefined),
        notes,
        tags
      },
      include: { subtasks: true, category: true }
    });
    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/toggle', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const existing = await prisma.task.findUnique({ where: { id: (req.params.id as string) } });
    if (!existing) {
      res.status(404).json({ success: false, message: 'Task not found' });
      return;
    }
    const newStatus = existing.status === 'COMPLETED' ? TaskStatus.NOT_STARTED : TaskStatus.COMPLETED;
    const updated = await prisma.task.update({
      where: { id: (req.params.id as string) },
      data: {
        status: newStatus,
        completedAt: newStatus === TaskStatus.COMPLETED ? new Date() : null
      },
      include: { subtasks: true }
    });
    res.json({ success: true, task: updated });
  } catch (error) {
    next(error);
  }
});

router.patch('/subtasks/:subtaskId/toggle', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const subtask = await prisma.subTask.findUnique({ where: { id: (req.params.subtaskId as string) } });
    if (!subtask) {
      res.status(404).json({ success: false, message: 'Subtask not found' });
      return;
    }
    const updated = await prisma.subTask.update({
      where: { id: (req.params.subtaskId as string) },
      data: { isCompleted: !subtask.isCompleted }
    });
    res.json({ success: true, subtask: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const id = req.params.id as string;
    await prisma.focusSession.deleteMany({ where: { taskId: id } });
    await prisma.subTask.deleteMany({ where: { taskId: id } });
    await prisma.task.deleteMany({ where: { id, userId: req.user!.id } });
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;