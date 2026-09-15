import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }]
    });
    res.json({ success: true, notes });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, content, isPinned, tags, linkedEntityType, linkedEntityId } = req.body;
    const note = await prisma.note.create({
      data: {
        userId: req.user!.id,
        title,
        content,
        isPinned: isPinned || false,
        tags,
        linkedEntityType,
        linkedEntityId
      }
    });
    res.status(201).json({ success: true, note });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, content, isPinned, tags, linkedEntityType, linkedEntityId } = req.body;
    const note = await prisma.note.update({
      where: { id: (req.params.id as string) },
      data: { title, content, isPinned, tags, linkedEntityType, linkedEntityId }
    });
    res.json({ success: true, note });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const id = req.params.id as string;
    await prisma.note.deleteMany({ where: { id, userId: req.user!.id } });
    res.json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;