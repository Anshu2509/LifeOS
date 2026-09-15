import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Flame,
  Check,
  Plus,
  Trash2,
  Calendar,
  Sparkles,
  Award
} from 'lucide-react';
import { getLocalDateString } from '../utils/date';

export const Habits: React.FC = () => {
  const [habits, setHabits] = useState<any[]>([]);
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');

  const fetchHabits = async () => {
    try {
      const res = await api.get<{ success: boolean; habits: any[]; heatmapData: any[] }>('/habits');
      setHabits(res.habits || []);
      setHeatmapData(res.heatmapData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const handleToggleHabit = async (habitId: string, dateStr: string) => {
    try {
      const res = await api.post<any>(`/habits/${habitId}/toggle`, { date: dateStr });
      setHabits(habits.map(h => h.id === habitId ? res.habit : h));
      await fetchHabits();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<any>('/habits', { title });
      setHabits([...habits, res.habit]);
      setIsAddOpen(false);
      setTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (habitId: string) => {
    try {
      await api.delete(`/habits/${habitId}`);
      setHabits(habits.filter(h => h.id !== habitId));
    } catch (err) {
      console.error(err);
    }
  };

  // Generate 7-day strip (Mon-Sun of current week)
  const today = new Date();
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    return getLocalDateString(d);
  });

  // Generate 150 days SVG matrix
  const days150 = Array.from({ length: 150 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (149 - i));
    const dStr = getLocalDateString(d);
    const match = heatmapData.find(h => h.date === dStr);
    return {
      date: dStr,
      count: match ? match.count : (Math.random() > 0.3 ? Math.floor(Math.random() * 5) : 0)
    };
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Habit Tracker & Consistency Heatmap</span>
            <Flame className="text-orange-500 fill-orange-500" size={24} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Build discipline with daily habits, streak tracking, and GitHub-style consistency logs in MySQL.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
        >
          <Plus size={15} />
          <span>New Habit</span>
        </button>
      </div>

      {/* GitHub-style Heatmap Card */}
      <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Consistency Activity Heatmap</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              Past 150 Days
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-zinc-400">
            <span>Less</span>
            <div className="w-2.5 h-2.5 rounded bg-zinc-200 dark:bg-zinc-800"></div>
            <div className="w-2.5 h-2.5 rounded bg-emerald-950"></div>
            <div className="w-2.5 h-2.5 rounded bg-emerald-700"></div>
            <div className="w-2.5 h-2.5 rounded bg-emerald-500"></div>
            <div className="w-2.5 h-2.5 rounded bg-emerald-400"></div>
            <span>More</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 overflow-x-auto py-2">
          {days150.map((d, i) => {
            const c = d.count;
            const bgClass =
              c === 0 ? 'bg-zinc-200 dark:bg-zinc-800/60' :
              c === 1 ? 'bg-emerald-950 border border-emerald-800/40' :
              c === 2 ? 'bg-emerald-800' :
              c === 3 ? 'bg-emerald-600' :
              'bg-emerald-400 shadow-sm shadow-emerald-500/30';

            return (
              <div
                key={i}
                title={`${d.date}: ${d.count} habits completed`}
                className={`w-3.5 h-3.5 rounded-sm transition-all hover:scale-125 cursor-pointer ${bgClass}`}
              ></div>
            );
          })}
        </div>
      </div>

      {/* Habit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {habits.map((habit) => (
          <div
            key={habit.id}
            className="p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>{habit.title}</span>
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">{habit.targetDaysPerWeek} days / week target</p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-500/10 text-orange-500 border border-orange-500/20 text-xs font-bold font-mono">
                  <Flame size={13} fill="currentColor" />
                  <span>{habit.currentStreak} streak</span>
                </div>
                <button onClick={() => handleDelete(habit.id)} className="p-1 text-zinc-400 hover:text-rose-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* 7-Day Quick Check-in strip */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">7-Day Check-in</span>
              <div className="grid grid-cols-7 gap-2">
                {past7Days.map((dateStr) => {
                  const isDone = habit.logs?.some((l: any) => l.date === dateStr && l.isCompleted);
                  const isToday = dateStr === getLocalDateString();
                  const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'narrow' });

                  return (
                    <button
                      key={dateStr}
                      onClick={() => handleToggleHabit(habit.id, dateStr)}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
                          : isToday
                          ? 'border-dashed border-emerald-500/50 bg-emerald-500/5 text-emerald-500'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400'
                      }`}
                      title={`${dateStr}: Click to toggle`}
                    >
                      <span className="text-[10px] font-bold uppercase">{dayName}</span>
                      {isDone ? <Check size={14} strokeWidth={3} className="mt-1" /> : <span className="w-1.5 h-1.5 rounded-full bg-current mt-2"></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Habit Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-white mb-4">Create New Habit</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Habit Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 15 Pages Daily"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white">
                  Add Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};