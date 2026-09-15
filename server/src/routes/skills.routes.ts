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
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Skill name is required' });
    }
    const cleanName = name.trim();
    let skill = await prisma.skill.findFirst({
      where: { userId: req.user!.id, name: cleanName }
    });

    if (!skill) {
      skill = await prisma.skill.create({
        data: {
          userId: req.user!.id,
          name: cleanName,
          category: category?.trim() || 'General',
          weeklyGoalMinutes: parseInt(weeklyGoalMinutes) || 120,
          monthlyGoalMinutes: parseInt(monthlyGoalMinutes) || 500,
          icon: icon || 'Sparkles'
        }
      });
    }

    res.status(201).json({ success: true, skill });
  } catch (error) {
    next(error);
  }
});

// Log session by skillName (auto-creates skill if needed) OR skillId
router.post('/log-session', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { skillName, skillId, category, durationMinutes, topicsCovered, notes, date } = req.body;
    const duration = parseInt(durationMinutes) || 45;
    const dateStr = date || new Date().toISOString().split('T')[0];

    let targetSkillId = skillId;

    if (!targetSkillId && skillName?.trim()) {
      const cleanName = skillName.trim();
      let skill = await prisma.skill.findFirst({
        where: { userId: req.user!.id, name: cleanName }
      });

      if (!skill) {
        skill = await prisma.skill.create({
          data: {
            userId: req.user!.id,
            name: cleanName,
            category: category?.trim() || 'Technical & Placement',
            weeklyGoalMinutes: 120,
            monthlyGoalMinutes: 500,
            icon: 'Sparkles'
          }
        });
      }
      targetSkillId = skill.id;
    }

    if (!targetSkillId) {
      return res.status(400).json({ error: 'Please specify a skill name' });
    }

    const session = await prisma.skillSession.create({
      data: {
        userId: req.user!.id,
        skillId: targetSkillId,
        durationMinutes: duration,
        topicsCovered,
        notes,
        date: dateStr
      }
    });

    const currentSkill = await prisma.skill.findUnique({ where: { id: targetSkillId } });
    const newTotal = (currentSkill?.totalInvestedMinutes || 0) + duration;
    const goal = currentSkill?.weeklyGoalMinutes || 120;
    const progressPercentage = Math.min(100, Math.round((newTotal / goal) * 100));

    const updatedSkill = await prisma.skill.update({
      where: { id: targetSkillId },
      data: {
        totalInvestedMinutes: { increment: duration },
        currentStreak: { increment: 1 },
        progressPercentage
      }
    });

    res.status(201).json({ success: true, session, skill: updatedSkill });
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

    const currentSkill = await prisma.skill.findUnique({ where: { id: (req.params.id as string) } });
    const newTotal = (currentSkill?.totalInvestedMinutes || 0) + duration;
    const goal = currentSkill?.weeklyGoalMinutes || 120;
    const progressPercentage = Math.min(100, Math.round((newTotal / goal) * 100));

    await prisma.skill.update({
      where: { id: (req.params.id as string) },
      data: {
        totalInvestedMinutes: { increment: duration },
        currentStreak: { increment: 1 },
        progressPercentage
      }
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    await prisma.skill.delete({
      where: { id: (req.params.id as string) }
    });
    res.json({ success: true, message: 'Skill deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;