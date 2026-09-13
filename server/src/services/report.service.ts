import { prisma } from '../prisma';
import { ProductivityService } from './productivity.service';

export class ReportService {
  static async getDailyReport(userId: string, dateStr: string) {
    // Ensure report exists and is up to date
    await ProductivityService.calculateForDate(userId, dateStr);

    const report = await prisma.dailyReport.findUnique({
      where: { userId_date: { userId, date: dateStr } },
      include: { reflection: true }
    });

    const activities = await prisma.activity.findMany({
      where: { userId, scheduledDate: dateStr },
      include: { category: true },
      orderBy: { order: 'asc' }
    });

    const leetcodeProblems = await prisma.leetCodeProblem.findMany({
      where: { userId, solvedDate: dateStr }
    });

    const focusSessions = await prisma.focusSession.findMany({
      where: {
        userId,
        startedAt: {
          gte: new Date(`${dateStr}T00:00:00`),
          lte: new Date(`${dateStr}T23:59:59`)
        }
      },
      include: { category: true }
    });

    return {
      report,
      activities,
      leetcodeProblems,
      focusSessions
    };
  }

  static async saveDailyReflection(userId: string, dateStr: string, data: any) {
    let report = await prisma.dailyReport.findUnique({
      where: { userId_date: { userId, date: dateStr } }
    });

    if (!report) {
      await ProductivityService.calculateForDate(userId, dateStr);
      report = await prisma.dailyReport.findUnique({
        where: { userId_date: { userId, date: dateStr } }
      });
    }

    if (!report) {
      throw new Error('Could not create or find daily report');
    }

    const reflection = await prisma.dailyReflection.upsert({
      where: { dailyReportId: report.id },
      create: {
        userId,
        dailyReportId: report.id,
        wentWell: data.wentWell,
        didNotGoWell: data.didNotGoWell,
        learned: data.learned,
        improveTomorrow: data.improveTomorrow,
        biggestAchievement: data.biggestAchievement,
        biggestDistraction: data.biggestDistraction,
        tomorrowPriority: data.tomorrowPriority,
        mood: data.mood || 'Good',
        energy: data.energy || 8,
        sleepQuality: data.sleepQuality || 'Good',
        productivityRating: data.productivityRating || 8
      },
      update: {
        wentWell: data.wentWell,
        didNotGoWell: data.didNotGoWell,
        learned: data.learned,
        improveTomorrow: data.improveTomorrow,
        biggestAchievement: data.biggestAchievement,
        biggestDistraction: data.biggestDistraction,
        tomorrowPriority: data.tomorrowPriority,
        mood: data.mood,
        energy: data.energy,
        sleepQuality: data.sleepQuality,
        productivityRating: data.productivityRating
      }
    });

    return reflection;
  }

  static async getWeeklyReport(userId: string) {
    return prisma.weeklyReport.findFirst({
      where: { userId },
      orderBy: { weekStartDate: 'desc' }
    });
  }

  static async getMonthlyReport(userId: string) {
    return prisma.monthlyReport.findFirst({
      where: { userId },
      orderBy: { yearMonth: 'desc' }
    });
  }

  static async getHistory(userId: string) {
    return prisma.dailyReport.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 60,
      include: { reflection: true }
    });
  }
}