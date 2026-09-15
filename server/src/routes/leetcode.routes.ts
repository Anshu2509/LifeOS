import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../prisma';
import { LeetCodeDifficulty } from '@prisma/client';
import { LeetCodeSyncService } from '../services/leetcodeSync.service';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const problems = await prisma.leetCodeProblem.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' }
    });

    const sessions = await prisma.leetCodeSession.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'desc' },
      take: 30
    });

    const totalProblems = problems.length;
    const easyCount = problems.filter(p => p.difficulty === 'EASY').length;
    const mediumCount = problems.filter(p => p.difficulty === 'MEDIUM').length;
    const hardCount = problems.filter(p => p.difficulty === 'HARD').length;
    const totalCodingMinutes = problems.reduce((acc, p) => acc + p.timeSpentMinutes, 0);

    // Topic map
    const topicMap: Record<string, number> = {};
    for (const p of problems) {
      topicMap[p.topic] = (topicMap[p.topic] || 0) + 1;
    }

    const settings = await prisma.userSetting.findUnique({
      where: { userId: req.user!.id }
    });
    const leetcodeUrl = settings?.leetcodeUrl || 'https://leetcode.com/u/Anshu2505';
    let username = 'Anshu2505';
    if (leetcodeUrl.includes('/u/')) {
      username = leetcodeUrl.split('/u/')[1].replace('/', '');
    } else if (leetcodeUrl.includes('leetcode.com/')) {
      username = leetcodeUrl.split('leetcode.com/')[1].replace('/', '');
    }

    // Try fetching live profile from official LeetCode platform
    const liveProfile = await LeetCodeSyncService.fetchLeetCodeLive(username);

    // Calculate database streak
    let dbStreak = 0;
    const checkDate = new Date();
    for (let i = 0; i < 30; i++) {
      const expectedD = new Date(checkDate.getTime() - i * 86400000).toISOString().split('T')[0];
      const match = sessions.find(s => s.date === expectedD && s.problemsSolved > 0);
      if (match) {
        dbStreak++;
      } else {
        break;
      }
    }

    res.json({
      success: true,
      profile: {
        username: liveProfile ? liveProfile.username : username,
        realName: liveProfile ? liveProfile.realName : (settings?.leetcodeUrl ? username : 'Anshu Raj'),
        avatar: liveProfile ? liveProfile.avatar : 'https://assets.leetcode.com/users/Anshu2505/avatar_1755089467.png',
        ranking: liveProfile ? liveProfile.ranking : 934282,
        reputation: liveProfile ? liveProfile.reputation : 0,
        totalActiveDays: liveProfile ? liveProfile.totalActiveDays : 131,
        leetcodeUrl: `https://leetcode.com/u/${liveProfile ? liveProfile.username : username}`,
        dailyTarget: settings?.dailyLeetCodeTarget || 3,
        isLive: !!liveProfile
      },
      stats: {
        total: liveProfile ? liveProfile.stats.total : totalProblems,
        easy: liveProfile ? liveProfile.stats.easy : easyCount,
        medium: liveProfile ? liveProfile.stats.medium : mediumCount,
        hard: liveProfile ? liveProfile.stats.hard : hardCount,
        codingHours: +(totalCodingMinutes / 60).toFixed(1),
        currentStreak: liveProfile ? liveProfile.streak : dbStreak,
        dbStreak
      },
      topics: Object.entries(topicMap).map(([topic, count]) => ({ topic, count })),
      problems,
      sessions,
      recentSubmissions: liveProfile ? liveProfile.recentSubmissions : []
    });
  } catch (error) {
    next(error);
  }
});

// Trigger Live Sync from LeetCode Profile
router.post('/sync', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { username } = req.body;
    const syncedData = await LeetCodeSyncService.syncForUser(req.user!.id, username);
    if (!syncedData) {
      res.status(404).json({ success: false, message: 'Could not sync with LeetCode profile. Please check the username.' });
      return;
    }
    res.json({ success: true, profile: syncedData, message: 'Successfully synced from official LeetCode profile!' });
  } catch (error) {
    next(error);
  }
});

// Update LeetCode profile URL / handle
router.patch('/profile', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { username, leetcodeUrl } = req.body;
    const cleanUser = (username || (leetcodeUrl ? leetcodeUrl.split('/u/')[1]?.replace('/', '') : 'Anshu2505')).trim();
    const finalUrl = `https://leetcode.com/u/${cleanUser}`;

    await prisma.userSetting.updateMany({
      where: { userId: req.user!.id },
      data: { leetcodeUrl: finalUrl }
    });

    const synced = await LeetCodeSyncService.syncForUser(req.user!.id, cleanUser);
    res.json({ success: true, leetcodeUrl: finalUrl, profile: synced });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { title, problemNumber, difficulty, topic, timeSpentMinutes, notes, solvedDate, codeSnippet } = req.body;
    const dateStr = solvedDate || new Date().toISOString().split('T')[0];

    const problem = await prisma.leetCodeProblem.create({
      data: {
        userId: req.user!.id,
        title,
        problemNumber: problemNumber ? parseInt(problemNumber) : null,
        difficulty: (difficulty as LeetCodeDifficulty) || LeetCodeDifficulty.EASY,
        topic: topic || 'General',
        timeSpentMinutes: timeSpentMinutes ? parseInt(timeSpentMinutes) : 20,
        notes,
        codeSnippet,
        solvedDate: dateStr
      }
    });

    // Update or create today's session
    await prisma.leetCodeSession.upsert({
      where: { userId_date: { userId: req.user!.id, date: dateStr } },
      create: {
        userId: req.user!.id,
        date: dateStr,
        problemsSolved: 1,
        timeSpentMinutes: problem.timeSpentMinutes,
        topics: problem.topic,
        notes: `Solved ${problem.title}`
      },
      update: {
        problemsSolved: { increment: 1 },
        timeSpentMinutes: { increment: problem.timeSpentMinutes }
      }
    });

    res.status(201).json({ success: true, problem });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const id = req.params.id as string;
    await prisma.leetCodeProblem.deleteMany({ where: { id, userId: req.user!.id } });
    res.json({ success: true, message: 'Problem removed successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;