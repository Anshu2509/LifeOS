import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import {
  History as HistoryIcon,
  Calendar,
  CheckCircle2,
  TrendingUp,
  Clock,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export const History: React.FC = () => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      const res = await api.get<{ success: boolean; history: any[] }>('/reports/history');
      setHistory(res.history || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
          <span>Daily Performance History Archive</span>
          <HistoryIcon className="text-emerald-500" size={26} />
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Review every previous day's calculated productivity score, focus hours, reflections, and routine completion.
        </p>
      </div>

      <div className="space-y-3">
        {history.map((day) => (
          <div
            key={day.id}
            className="p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex flex-col items-center justify-center font-mono shrink-0">
                <span className="text-sm font-black">{day.productivityScore}%</span>
              </div>

              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white font-mono">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </h3>
                {day.reflection?.biggestAchievement ? (
                  <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">
                    "{day.reflection.biggestAchievement}"
                  </p>
                ) : (
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Routine Completion: {Math.round(day.routineCompletionRate * 100)}%
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-6 self-end sm:self-center">
              <div className="text-right text-xs">
                <span className="text-zinc-400">Focus Time</span>
                <p className="font-mono font-bold text-zinc-900 dark:text-white">
                  {Math.floor(day.totalFocusMinutes / 60)}h {day.totalFocusMinutes % 60}m
                </p>
              </div>

              <div className="text-right text-xs">
                <span className="text-zinc-400">Coding</span>
                <p className="font-mono font-bold text-amber-500">
                  {Math.floor(day.codingMinutes / 60)}h {day.codingMinutes % 60}m
                </p>
              </div>

              <Link
                to={`/reports`}
                className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                title="View Full Report"
              >
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};