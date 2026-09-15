import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';
import { ActivityStatus, Priority } from '@prisma/client';

const router = Router();

function parseTimeToMinutes(t?: string | null): number {
  if (!t) return 0;
  const match = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 0;
  let h = parseInt(match[1]);
  const m = parseInt(match[2]);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0; // Sharp 12:00 AM Midnight = 0 minutes
  return h * 60 + m;
}

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const routines = await prisma.routine.findMany({
      where: { userId: req.user!.id },
      include: {
        items: {
          include: { category: true },
          orderBy: { order: 'asc' }
        }
      }
    });

    const categories = await prisma.category.findMany({
      where: { userId: req.user!.id },
      orderBy: { order: 'asc' }
    });

    routines.forEach(r => {
      r.items.sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
    });

    res.json({ success: true, routines, categories });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { name, description, startTime, endTime, isDefault } = req.body;
    if (isDefault) {
      await prisma.routine.updateMany({
        where: { userId: req.user!.id },
        data: { isDefault: false }
      });
    }
    const routine = await prisma.routine.create({
      data: {
        userId: req.user!.id,
        name,
        description,
        startTime,
        endTime,
        isDefault: isDefault || false
      }
    });
    res.status(201).json({ success: true, routine });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { name, description, startTime, endTime, isDefault, isActive } = req.body;
    if (isDefault) {
      await prisma.routine.updateMany({
        where: { userId: req.user!.id, id: { not: (req.params.id as string) } },
        data: { isDefault: false }
      });
    }
    const routine = await prisma.routine.update({
      where: { id: (req.params.id as string) },
      data: { name, description, startTime, endTime, isDefault, isActive }
    });
    res.json({ success: true, routine });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const routineId = req.params.id as string;
    const routine = await prisma.routine.findFirst({
      where: { id: routineId, userId: req.user!.id }
    });
    if (!routine) {
      return res.status(404).json({ success: false, message: 'Routine not found' });
    }

    // Delete routine items first
    await prisma.routineItem.deleteMany({
      where: { routineId }
    });
    await prisma.routine.deleteMany({
      where: { id: routineId, userId: req.user!.id }
    });
    res.json({ success: true, message: 'Routine deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Delete individual routine item (supports /items/:itemId and /:id/items/:itemId)
router.delete('/items/:itemId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const itemId = req.params.itemId as string;
    await prisma.routineItem.deleteMany({
      where: { id: itemId }
    });
    res.json({ success: true, message: 'Routine item deleted successfully' });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/items/:itemId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const itemId = req.params.itemId as string;
    await prisma.routineItem.deleteMany({
      where: { id: itemId }
    });
    res.json({ success: true, message: 'Routine item deleted successfully' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/items', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, startTime, endTime, defaultDuration, priority, icon } = req.body;
    const count = await prisma.routineItem.count({ where: { routineId: (req.params.id as string) } });
    const item = await prisma.routineItem.create({
      data: {
        routineId: (req.params.id as string),
        title,
        description,
        categoryId: categoryId || null,
        startTime,
        endTime,
        defaultDuration: defaultDuration || 30,
        priority: priority || 'MEDIUM',
        icon,
        order: count + 1
      },
      include: { category: true }
    });
    res.status(201).json({ success: true, item });
  } catch (error) {
    next(error);
  }
});

router.put('/items/:itemId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, startTime, endTime, defaultDuration, priority, icon, order } = req.body;
    const item = await prisma.routineItem.update({
      where: { id: (req.params.itemId as string) },
      data: {
        title: title !== undefined ? title : undefined,
        description: description !== undefined ? description : undefined,
        categoryId: categoryId !== undefined ? (categoryId || null) : undefined,
        startTime: startTime !== undefined ? startTime : undefined,
        endTime: endTime !== undefined ? endTime : undefined,
        defaultDuration: defaultDuration !== undefined ? parseInt(defaultDuration) : undefined,
        priority: priority !== undefined ? priority : undefined,
        icon: icon !== undefined ? icon : undefined,
        order: order !== undefined ? parseInt(order) : undefined
      },
      include: { category: true }
    });
    res.json({ success: true, item });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/items/:itemId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, description, categoryId, startTime, endTime, defaultDuration, priority, icon, order } = req.body;
    const item = await prisma.routineItem.update({
      where: { id: (req.params.itemId as string) },
      data: {
        title: title !== undefined ? title : undefined,
        description: description !== undefined ? description : undefined,
        categoryId: categoryId !== undefined ? (categoryId || null) : undefined,
        startTime: startTime !== undefined ? startTime : undefined,
        endTime: endTime !== undefined ? endTime : undefined,
        defaultDuration: defaultDuration !== undefined ? parseInt(defaultDuration) : undefined,
        priority: priority !== undefined ? priority : undefined,
        icon: icon !== undefined ? icon : undefined,
        order: order !== undefined ? parseInt(order) : undefined
      },
      include: { category: true }
    });
    res.json({ success: true, item });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/apply-to-today', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const routine = await prisma.routine.findFirst({
      where: { id: (req.params.id as string), userId: req.user!.id },
      include: { items: { orderBy: { order: 'asc' } } }
    });
    if (!routine) {
      res.status(404).json({ success: false, message: 'Routine not found' });
      return;
    }
    const todayStr = (req.body?.date as string) || new Date().toISOString().split('T')[0];
    await prisma.activity.deleteMany({
      where: { userId: req.user!.id, scheduledDate: todayStr, status: ActivityStatus.NOT_STARTED }
    });

    const sortedRoutineItems = [...routine.items].sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

    let idx = 1;
    for (const item of sortedRoutineItems) {
      await prisma.activity.create({
        data: {
          userId: req.user!.id,
          scheduledDate: todayStr,
          title: item.title,
          description: item.description,
          categoryId: item.categoryId,
          startTime: item.startTime,
          endTime: item.endTime,
          expectedDuration: item.defaultDuration,
          actualDuration: 0,
          priority: item.priority || Priority.MEDIUM,
          status: ActivityStatus.NOT_STARTED,
          icon: item.icon,
          order: idx++
        }
      });
    }
    res.json({ success: true, message: `Routine "${routine.name}" applied to today's schedule!` });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/default', authenticate, async (req: AuthRequest, res, next) => {
  try {
    await prisma.routine.updateMany({
      where: { userId: req.user!.id },
      data: { isDefault: false }
    });
    const routine = await prisma.routine.update({
      where: { id: (req.params.id as string) },
      data: { isDefault: true }
    });
    res.json({ success: true, routine });
  } catch (error) {
    next(error);
  }
});

export default router;