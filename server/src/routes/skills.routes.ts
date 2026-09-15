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
      return res.status(400).json({ success: false, message: 'Skill name is required' });
    }
    const cleanName = name.trim();

    // Check case-insensitively for existing skill
    const userSkills = await prisma.skill.findMany({
      where: { userId: req.user!.id }
    });
    const existing = userSkills.find(
      s => s.name.trim().toLowerCase() === cleanName.toLowerCase()
    );

    if (existing) {
      return res.status(200).json({ success: true, skill: existing, message: 'Skill already exists' });
    }

    const skill = await prisma.skill.create({
      data: {
        userId: req.user!.id,
        name: cleanName,
        category: category?.trim() || 'General',
        weeklyGoalMinutes: parseInt(weeklyGoalMinutes) || 120,
        monthlyGoalMinutes: parseInt(monthlyGoalMinutes) || 500,
        icon: icon || 'Sparkles'
      }
    });

    res.status(201).json({ success: true, skill, message: 'Skill created successfully' });
  } catch (error: any) {
    if (error.code === 'P2002') {
      const existing = await prisma.skill.findFirst({
        where: { userId: req.user!.id, name: req.body?.name?.trim() }
      });
      if (existing) {
        return res.status(200).json({ success: true, skill: existing, message: 'Skill already exists' });
      }
    }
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
      const userSkills = await prisma.skill.findMany({
        where: { userId: req.user!.id }
      });
      let skill = userSkills.find(
        s => s.name.trim().toLowerCase() === cleanName.toLowerCase()
      );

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
      return res.status(400).json({ success: false, message: 'Please specify a skill name' });
    }

    const session = await prisma.skillSession.create({
      data: {
        userId: req.user!.id,
        skillId: targetSkillId,
        durationMinutes: duration,
        topicsCovered: topicsCovered?.trim() || null,
        notes: notes?.trim() || null,
        date: dateStr
      }
    });

    const currentSkill = await prisma.skill.findUnique({ where: { id: targetSkillId } });
    if (currentSkill) {
      const newTotal = (currentSkill.totalInvestedMinutes || 0) + duration;
      const goal = currentSkill.weeklyGoalMinutes || 120;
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
    } else {
      res.status(201).json({ success: true, session });
    }
  } catch (error) {
    next(error);
  }
});

router.post('/:id/sessions', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { durationMinutes, topicsCovered, notes, date } = req.body;
    const dateStr = date || new Date().toISOString().split('T')[0];
    const duration = parseInt(durationMinutes) || 45;
    const skillId = req.params.id as string;

    const session = await prisma.skillSession.create({
      data: {
        userId: req.user!.id,
        skillId,
        durationMinutes: duration,
        topicsCovered: topicsCovered?.trim() || null,
        notes: notes?.trim() || null,
        date: dateStr
      }
    });

    const currentSkill = await prisma.skill.findUnique({ where: { id: skillId } });
    if (currentSkill) {
      const newTotal = (currentSkill.totalInvestedMinutes || 0) + duration;
      const goal = currentSkill.weeklyGoalMinutes || 120;
      const progressPercentage = Math.min(100, Math.round((newTotal / goal) * 100));

      const updatedSkill = await prisma.skill.update({
        where: { id: skillId },
        data: {
          totalInvestedMinutes: { increment: duration },
          currentStreak: { increment: 1 },
          progressPercentage
        }
      });
      res.status(201).json({ success: true, session, skill: updatedSkill });
    } else {
      res.status(201).json({ success: true, session });
    }
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const skillId = req.params.id as string;
    const skill = await prisma.skill.findFirst({
      where: { id: skillId, userId: req.user!.id }
    });

    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found' });
    }

    // Delete related sessions first to prevent TiDB / MySQL foreign key cascade errors
    await prisma.skillSession.deleteMany({
      where: { skillId }
    });

    await prisma.skill.deleteMany({
      where: { id: skillId, userId: req.user!.id }
    });

    res.json({ success: true, message: 'Skill deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;