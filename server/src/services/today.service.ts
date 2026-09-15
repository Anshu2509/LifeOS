import { prisma } from '../prisma';
import { ActivityStatus } from '@prisma/client';
import { ProductivityService } from './productivity.service';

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

export class TodayService {
  static async getTodaySchedule(userId: string, dateStr: string) {
    let activities = await prisma.activity.findMany({
      where: { userId, scheduledDate: dateStr },
      include: { category: true, logs: true },
      orderBy: { order: 'asc' }
    });

    // If no activities exist for this day yet, automatically generate them from the default routine!
    if (activities.length === 0) {
      const defaultRoutine = await prisma.routine.findFirst({
        where: { userId, isDefault: true, isActive: true },
        include: { items: true }
      });

      if (defaultRoutine && defaultRoutine.items.length > 0) {
        const sortedItems = [...defaultRoutine.items].sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
        let idx = 1;
        for (const item of sortedItems) {
          await prisma.activity.create({
            data: {
              userId,
              scheduledDate: dateStr,
              title: item.title,
              description: item.description,
              categoryId: item.categoryId,
              startTime: item.startTime,
              endTime: item.endTime,
              expectedDuration: item.defaultDuration,
              actualDuration: 0,
              priority: item.priority,
              status: ActivityStatus.NOT_STARTED,
              icon: item.icon,
              order: idx++
            }
          });
        }

        activities = await prisma.activity.findMany({
          where: { userId, scheduledDate: dateStr },
          include: { category: true, logs: true },
          orderBy: { order: 'asc' }
        });
      }
    }

    const breakdown = await ProductivityService.calculateForDate(userId, dateStr);

    activities.sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

    return {
      date: dateStr,
      breakdown,
      activities
    };
  }

  static async completeActivity(userId: string, activityId: string, actualDurationMinutes?: number, notes?: string) {
    const existing = await prisma.activity.findFirst({
      where: { id: activityId, userId }
    });

    if (!existing) {
      throw new Error('Activity not found or unauthorized');
    }

    const duration = actualDurationMinutes ?? (existing.actualDuration > 0 ? existing.actualDuration : existing.expectedDuration);

    const updated = await prisma.activity.update({
      where: { id: activityId },
      data: {
        status: ActivityStatus.COMPLETED,
        actualDuration: duration,
        completedAt: new Date(),
        notes: notes ?? existing.notes
      },
      include: { category: true }
    });

    // Add activity log
    await prisma.activityLog.create({
      data: {
        activityId,
        status: ActivityStatus.COMPLETED,
        duration,
        notes: notes ?? 'Marked as completed via 1-click completion'
      }
    });

    // Recalculate productivity score immediately
    const breakdown = await ProductivityService.calculateForDate(userId, existing.scheduledDate);

    return {
      activity: updated,
      breakdown
    };
  }

  static async updateActivityStatus(userId: string, activityId: string, status: ActivityStatus, actualDuration?: number, notes?: string) {
    const existing = await prisma.activity.findFirst({
      where: { id: activityId, userId }
    });

    if (!existing) {
      throw new Error('Activity not found or unauthorized');
    }

    const updated = await prisma.activity.update({
      where: { id: activityId },
      data: {
        status,
        actualDuration: actualDuration !== undefined ? actualDuration : existing.actualDuration,
        completedAt: status === ActivityStatus.COMPLETED ? new Date() : (status === ActivityStatus.NOT_STARTED ? null : existing.completedAt),
        notes: notes !== undefined ? notes : existing.notes
      },
      include: { category: true }
    });

    await prisma.activityLog.create({
      data: {
        activityId,
        status,
        duration: updated.actualDuration,
        notes: notes ?? `Status changed to ${status}`
      }
    });

    const breakdown = await ProductivityService.calculateForDate(userId, existing.scheduledDate);

    return {
      activity: updated,
      breakdown
    };
  }
}