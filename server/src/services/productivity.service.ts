import { prisma } from '../prisma';

export interface ProductivityScoreBreakdown {
  score: number;
  taskCompletionRate: number;     // 0-1
  routineCompletionRate: number;  // 0-1
  habitConsistencyRate: number;   // 0-1
  focusTimeRate: number;          // 0-1
  goalCompletionRate: number;     // 0-1
  totalFocusMinutes: number;
  codingMinutes: number;
  studyMinutes: number;
  skillMinutes: number;
  completedActivities: number;
  partialActivities: number;
  skippedActivities: number;
  missedActivities: number;
  totalActivities: number;
}

export class ProductivityService {
  /**
   * Calculates the true productivity score from real MySQL records
   * Formula:
   * Tasks: 30%
   * Routine: 25%
   * Focus Time: 20%
   * Habits: 15%
   * Goals: 10%
   */
  static async calculateForDate(userId: string, dateStr: string): Promise<ProductivityScoreBreakdown> {
    // 1. Routine Activities
    const activities = await prisma.activity.findMany({
      where: { userId, scheduledDate: dateStr },
      include: { category: true }
    });

    let completedActivities = 0;
    let partialActivities = 0;
    let skippedActivities = 0;
    let missedActivities = 0;
    let routinePoints = 0;

    for (const act of activities) {
      if (act.status === 'COMPLETED') {
        completedActivities++;
        routinePoints += 1.0;
      } else if (act.status === 'PARTIALLY_COMPLETED') {
        partialActivities++;
        routinePoints += 0.5;
      } else if (act.status === 'SKIPPED') {
        skippedActivities++;
      } else if (act.status === 'MISSED') {
        missedActivities++;
      }
    }

    const totalActivities = activities.length;
    const routineCompletionRate = totalActivities > 0 ? routinePoints / totalActivities : 0;

    // 2. Tasks for the day
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        OR: [
          { dueDate: dateStr },
          { completedAt: { gte: new Date(`${dateStr}T00:00:00`), lte: new Date(`${dateStr}T23:59:59`) } }
        ]
      }
    });

    let taskCompletionRate = 0;
    if (tasks.length > 0) {
      const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
      taskCompletionRate = completedTasks / tasks.length;
    }

    // 3. Habits for the day
    const totalActiveHabits = await prisma.habit.count({ where: { userId, isActive: true } });
    const completedHabitLogs = await prisma.habitLog.count({
      where: { habit: { userId }, date: dateStr, isCompleted: true }
    });
    const habitConsistencyRate = totalActiveHabits > 0 ? Math.min(1.0, completedHabitLogs / totalActiveHabits) : 0;

    // 4. Focus Sessions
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

    let totalFocusMinutes = 0;
    let codingMinutes = 0;
    let studyMinutes = 0;
    let skillMinutes = 0;

    for (const s of focusSessions) {
      totalFocusMinutes += s.durationMinutes;
      const catName = s.category?.name?.toLowerCase() || '';
      if (catName.includes('coding') || catName.includes('dev')) {
        codingMinutes += s.durationMinutes;
      } else if (catName.includes('college') || catName.includes('study')) {
        studyMinutes += s.durationMinutes;
      } else if (catName.includes('skill')) {
        skillMinutes += s.durationMinutes;
      }
    }

    // Also factor actual activity durations for coding/study/skills
    for (const act of activities) {
      if (act.status === 'COMPLETED' || act.status === 'IN_PROGRESS' || act.status === 'PARTIALLY_COMPLETED') {
        const catName = act.category?.name?.toLowerCase() || '';
        const dur = act.actualDuration > 0 ? act.actualDuration : act.expectedDuration;
        if (catName.includes('coding') || catName.includes('dev') || catName.includes('leetcode')) {
          codingMinutes = Math.max(codingMinutes, dur);
        } else if (catName.includes('college') || catName.includes('fundament') || catName.includes('revision')) {
          studyMinutes = Math.max(studyMinutes, dur);
        } else if (catName.includes('skill')) {
          skillMinutes = Math.max(skillMinutes, dur);
        }
      }
    }

    // User settings for target
    const settings = await prisma.userSetting.findUnique({ where: { userId } });
    const targetFocus = settings?.dailyFocusTargetMinutes || 300;
    const effectiveFocus = Math.max(totalFocusMinutes, (codingMinutes + studyMinutes + skillMinutes));
    const focusTimeRate = Math.min(1.0, effectiveFocus / targetFocus);

    // 5. Goals
    const activeGoals = await prisma.goal.findMany({ where: { userId } });
    let goalCompletionRate = 0;
    if (activeGoals.length > 0) {
      const completedGoals = activeGoals.filter(g => g.isCompleted || (g.currentValue >= g.targetValue)).length;
      goalCompletionRate = completedGoals / activeGoals.length;
    }

    // Final Weighted Score (0 to 100)
    // Tasks: 30%, Routine: 25%, Focus Time: 20%, Habits: 15%, Goals: 10%
    const rawScore = (taskCompletionRate * 30) +
                     (routineCompletionRate * 25) +
                     (focusTimeRate * 20) +
                     (habitConsistencyRate * 15) +
                     (goalCompletionRate * 10);

    const score = Math.min(100, Math.max(0, Math.round(rawScore)));

    // Upsert DailyReport
    await prisma.dailyReport.upsert({
      where: { userId_date: { userId, date: dateStr } },
      create: {
        userId,
        date: dateStr,
        productivityScore: score,
        routineCompletionRate,
        taskCompletionRate,
        habitConsistencyRate,
        totalFocusMinutes: effectiveFocus,
        codingMinutes,
        studyMinutes,
        skillMinutes,
        collegeMinutes: 300,
        completedActivities,
        partialActivities,
        skippedActivities,
        missedActivities
      },
      update: {
        productivityScore: score,
        routineCompletionRate,
        taskCompletionRate,
        habitConsistencyRate,
        totalFocusMinutes: effectiveFocus,
        codingMinutes,
        studyMinutes,
        skillMinutes,
        completedActivities,
        partialActivities,
        skippedActivities,
        missedActivities
      }
    });

    return {
      score,
      taskCompletionRate,
      routineCompletionRate,
      habitConsistencyRate,
      focusTimeRate,
      goalCompletionRate,
      totalFocusMinutes: effectiveFocus,
      codingMinutes,
      studyMinutes,
      skillMinutes,
      completedActivities,
      partialActivities,
      skippedActivities,
      missedActivities,
      totalActivities
    };
  }
}