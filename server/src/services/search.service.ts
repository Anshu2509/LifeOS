import { prisma } from '../prisma';

export class SearchService {
  static async searchAll(userId: string, query: string) {
    if (!query || query.trim().length === 0) {
      return { activities: [], tasks: [], habits: [], subjects: [], notes: [], leetcode: [] };
    }

    const q = query.trim();

    const [activities, tasks, habits, subjects, notes, leetcode] = await Promise.all([
      prisma.activity.findMany({
        where: { userId, title: { contains: q } },
        take: 5,
        select: { id: true, title: true, status: true, scheduledDate: true, startTime: true }
      }),
      prisma.task.findMany({
        where: { userId, title: { contains: q } },
        take: 5,
        select: { id: true, title: true, priority: true, status: true, dueDate: true }
      }),
      prisma.habit.findMany({
        where: { userId, title: { contains: q } },
        take: 5,
        select: { id: true, title: true, currentStreak: true }
      }),
      prisma.subject.findMany({
        where: { userId, name: { contains: q } },
        take: 5,
        select: { id: true, name: true, progressPercentage: true }
      }),
      prisma.note.findMany({
        where: { userId, OR: [{ title: { contains: q } }, { content: { contains: q } }] },
        take: 5,
        select: { id: true, title: true, tags: true }
      }),
      prisma.leetCodeProblem.findMany({
        where: { userId, OR: [{ title: { contains: q } }, { topic: { contains: q } }] },
        take: 5,
        select: { id: true, title: true, difficulty: true, topic: true }
      })
    ]);

    return {
      activities,
      tasks,
      habits,
      subjects,
      notes,
      leetcode
    };
  }
}