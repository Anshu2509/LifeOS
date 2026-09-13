import { prisma } from '../prisma';
import { ActivityStatus } from '@prisma/client';
import { ProductivityService } from './productivity.service';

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
        include: { items: { orderBy: { order: 'asc' } } }
      });

      if (defaultRoutine && defaultRoutine.items.length > 0) {
        for (const item of defaultRoutine.items) {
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
              order: item.order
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