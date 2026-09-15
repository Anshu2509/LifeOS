import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ListTodo,
  Flame,
  Clock,
  Sparkles
} from 'lucide-react';
import { getLocalDateString } from '../utils/date';

export const CalendarPage: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState<string>(getLocalDateString().substring(0, 7)); // YYYY-MM
  const [calendarData, setCalendarData] = useState<any>({ activities: [], tasks: [], habitLogs: [], reports: [] });
  const [selectedDay, setSelectedDay] = useState<string>(getLocalDateString());
  const [loading, setLoading] = useState(true);

  const fetchCalendar = async (monthStr: string) => {
    try {
      const res = await api.get<{ success: boolean; [key: string]: any }>(`/calendar?month=${monthStr}`);
      setCalendarData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendar(currentMonth);
  }, [currentMonth]);

  const changeMonth = (offset: number) => {
    const [y, m] = currentMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + offset, 1);
    setCurrentMonth(d.toISOString().substring(0, 7));
  };

  // Generate days in month
  const [year, month] = currentMonth.split('-').map(Number);
  const totalDays = new Date(year, month, 0).getDate();
  const firstDayIndex = new Date(year, month - 1, 1).getDay();

  const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });

  // Selected Day summary
  const dayActivities = (calendarData.activities || []).filter((a: any) => a.scheduledDate === selectedDay);
  const dayTasks = (calendarData.tasks || []).filter((t: any) => t.dueDate === selectedDay);
  const dayReport = (calendarData.reports || []).find((r: any) => r.date === selectedDay);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>LifeOS Calendar</span>
            <CalendarIcon className="text-emerald-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Unified view of routine activities, tasks, habit logs, and daily productivity history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => changeMonth(-1)}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="font-bold text-sm text-zinc-900 dark:text-white min-w-[140px] text-center">
            {monthName}
          </span>
          <button
            onClick={() => changeMonth(1)}
            className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid (8 cols) */}
        <div className="lg:col-span-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-mono font-bold text-zinc-400 pb-2 border-b border-zinc-100 dark:border-zinc-800">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {/* Blank leading days */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`blank-${i}`} className="h-20 rounded-2xl bg-zinc-50/50 dark:bg-zinc-950/20 opacity-30"></div>
            ))}

            {/* Active days */}
            {Array.from({ length: totalDays }).map((_, i) => {
              const dayNum = i + 1;
              const dateStr = `${currentMonth}-${String(dayNum).padStart(2, '0')}`;
              const isSelected = selectedDay === dateStr;
              const isToday = dateStr === getLocalDateString();

              const actCount = (calendarData.activities || []).filter((a: any) => a.scheduledDate === dateStr).length;
              const report = (calendarData.reports || []).find((r: any) => r.date === dateStr);

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDay(dateStr)}
                  className={`h-20 p-2 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/50 ring-2 ring-emerald-500/30'
                      : isToday
                      ? 'border-emerald-500/40 bg-zinc-50 dark:bg-zinc-950'
                      : 'border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-mono font-bold ${isToday ? 'text-emerald-500' : 'text-zinc-700 dark:text-zinc-300'}`}>
                      {dayNum}
                    </span>
                    {report && (
                      <span className="text-[10px] font-mono font-bold text-emerald-500">
                        {report.productivityScore}%
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {actCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title={`${actCount} activities`}></span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Deep Dive (4 cols) */}
        <div className="lg:col-span-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 shadow-sm space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Day Details</span>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white font-mono mt-0.5">{selectedDay}</h3>
          </div>

          {dayReport && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 space-y-1">
              <div className="flex items-center justify-between font-bold">
                <span>Productivity Score:</span>
                <span className="font-mono text-sm">{dayReport.productivityScore} / 100</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>Focus Hours:</span>
                <span className="font-mono">{+(dayReport.totalFocusMinutes / 60).toFixed(1)}h</span>
              </div>
            </div>
          )}

          {/* Activities list */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Activities ({dayActivities.length})</h4>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {dayActivities.length === 0 ? (
                <p className="text-xs text-zinc-500 py-3">No routine activities for this date.</p>
              ) : (
                dayActivities.map((a: any) => (
                  <div key={a.id} className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between">
                    <span className={`font-semibold ${a.status === 'COMPLETED' ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-white'}`}>
                      {a.title}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">{a.startTime}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};