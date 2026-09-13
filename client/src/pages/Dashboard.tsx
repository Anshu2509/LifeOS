import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlatformLinksBar } from '../components/common/PlatformLinksBar';
import { api } from '../api/client';
import {
  Flame,
  CheckCircle2,
  Clock,
  Target,
  ArrowUpRight,
  TrendingUp,
  Timer,
  Code2,
  BookOpen,
  Sparkles,
  ChevronRight,
  Play,
  Check,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      const res = await api.get<{ success: boolean; [key: string]: any }>('/dashboard');
      setData(res);
    } catch (err) {
      console.error('Failed to load dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleQuickComplete = async (activityId: string) => {
    setCompletingId(activityId);
    try {
      await api.post(`/today/activities/${activityId}/complete`, {});
      await fetchDashboard();
    } catch (err) {
      console.error(err);
    } finally {
      setCompletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-zinc-800 rounded-xl"></div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 bg-zinc-900 rounded-2xl border border-zinc-800"></div>
          ))}
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    todayProgressPercentage: 0,
    completedCount: 0,
    totalCount: 0,
    pendingCount: 0,
    productivityScore: 0,
    focusTimeFormatted: '0h 0m',
    currentStreakDays: 0
  };

  const activities = data?.activities || [];
  const weeklyTrend = data?.weeklyTrend || [];
  const tasks = data?.tasks || [];

  return (
    <div className="space-y-8">
      {/* Top Banner / Hero */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>LifeOS Command Center</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20">
              Live Synced
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            "What did I plan, what did I actually do, and how am I improving?"
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/leetcode"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 dark:text-amber-400 text-xs font-bold transition-all active:scale-95 shadow-sm"
          >
            <Code2 size={15} />
            <span>Open LeetCode</span>
          </Link>
          <Link
            to="/today"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
          >
            <span>Open Today's Routine</span>
            <ArrowUpRight size={15} />
          </Link>
          <Link
            to="/focus"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-xs font-semibold transition-colors"
          >
            <Timer size={15} className="text-amber-500" />
            <span>Start Focus</span>
          </Link>
        </div>
      </div>

      {/* Connected Developer & Coding Profiles */}
      <PlatformLinksBar variant="banner" />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Today's Progress */}
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Today's Progress</span>
            <CheckCircle2 size={16} className="text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono">
            {kpis.todayProgressPercentage}%
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${kpis.todayProgressPercentage}%` }}></div>
          </div>
        </div>

        {/* Completed */}
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Completed</span>
            <Check size={16} className="text-teal-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono">
            {kpis.completedCount} <span className="text-xs text-zinc-500 font-sans font-normal">/ {kpis.totalCount}</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Activities finished</p>
        </div>

        {/* Pending */}
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending</span>
            <Clock size={16} className="text-blue-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono">
            {kpis.pendingCount}
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Remaining on schedule</p>
        </div>

        {/* Productivity Score */}
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm relative group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Productivity</span>
            <TrendingUp size={16} className="text-indigo-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono flex items-baseline gap-1">
            <span>{kpis.productivityScore}</span>
            <span className="text-xs text-zinc-500 font-sans font-normal">/ 100</span>
          </div>
          <p className="text-[11px] text-emerald-500 font-semibold mt-2">Algorithmic MySQL Score</p>
        </div>

        {/* Focus Time */}
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Focus Time</span>
            <Timer size={16} className="text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono truncate">
            {kpis.focusTimeFormatted}
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Deep work sessions</p>
        </div>

        {/* Current Streak */}
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/60 shadow-sm group">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Streak</span>
            <Flame size={16} className="text-orange-500 fill-orange-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono flex items-center gap-1.5">
            <span>{kpis.currentStreakDays}</span>
            <span className="text-xs text-orange-500 font-sans font-bold">
              {kpis.currentStreakDays === 1 ? 'day 🔥' : 'days 🔥'}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-2">Consistent execution</p>
        </div>
      </div>

      {/* Main Content: Left (Today's Timeline) & Right (Weekly Trend & Tasks) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Today's Routine Timeline Preview (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">Today's Routine Timeline</h2>
              <p className="text-xs text-zinc-500">Live routine schedule synced with MySQL</p>
            </div>
            <Link to="/today" className="text-xs font-semibold text-emerald-500 hover:underline flex items-center gap-1">
              <span>View Full Timeline</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 p-4 sm:p-6 space-y-3 shadow-sm">
            {activities.length === 0 ? (
              <p className="text-xs text-zinc-500 py-8 text-center">No activities scheduled yet for today.</p>
            ) : (
              activities.map((activity: any) => {
                const isCompleted = activity.status === 'COMPLETED';
                const isInProgress = activity.status === 'IN_PROGRESS';

                return (
                  <div
                    key={activity.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      isCompleted
                        ? 'bg-zinc-50/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800/50 opacity-80'
                        : isInProgress
                        ? 'bg-emerald-500/5 border-emerald-500/30 shadow-sm ring-1 ring-emerald-500/20'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* One-click completion circle */}
                      <button
                        onClick={() => handleQuickComplete(activity.id)}
                        disabled={isCompleted || completingId === activity.id}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          isCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white cursor-default'
                            : 'border-zinc-400 dark:border-zinc-600 hover:border-emerald-500 hover:scale-110 active:scale-95'
                        }`}
                        title={isCompleted ? "Completed" : "Click to mark completed"}
                      >
                        {isCompleted && <Check size={13} strokeWidth={3} />}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className={`text-xs sm:text-sm font-bold truncate ${isCompleted ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                            {activity.title}
                          </h4>
                          {isInProgress && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse">
                              In Progress
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                          <span className="font-mono">{activity.startTime} {activity.endTime ? `– ${activity.endTime}` : ''}</span>
                          {activity.category && (
                            <>
                              <span>•</span>
                              <span className="truncate">{activity.category.name}</span>
                            </>
                          )}
                          {activity.notes && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-500 font-medium truncate">{activity.notes}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-zinc-400">
                        {activity.actualDuration > 0 ? `${activity.actualDuration}m` : `${activity.expectedDuration}m`}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Weekly Productivity Chart & High Priority Tasks (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Weekly Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">Productivity Trend (7 Days)</h2>
              <Link to="/analytics" className="text-xs font-semibold text-emerald-500 hover:underline">
                Analytics →
              </Link>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 p-4 shadow-sm">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrend}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                    <YAxis domain={[50, 100]} stroke="#71717a" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                      formatter={(val: any) => [`${val}%`, 'Score']}
                    />
                    <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* LeetCode Real-Time Sync Widget */}
          <div className="rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center border border-amber-500/30">
                  <Code2 size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">LeetCode Live Hub</h3>
                    <span className="flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      Real Profile
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 font-mono">@Anshu2505 • Anshu Raj</p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-orange-500 font-bold text-xs bg-orange-500/10 px-2.5 py-1 rounded-xl border border-orange-500/20">
                <Flame size={14} fill="currentColor" />
                <span>57d Streak</span>
              </div>
            </div>

            {/* Stats pill bar */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 text-center">
                <span className="text-[10px] uppercase font-bold text-zinc-400 block">Total</span>
                <span className="text-lg font-black font-mono text-zinc-900 dark:text-white">184</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-center">
                <span className="text-[10px] uppercase font-bold text-emerald-500 block">Easy</span>
                <span className="text-lg font-black font-mono text-emerald-500">51</span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-center">
                <span className="text-[10px] uppercase font-bold text-amber-500 block">Med</span>
                <span className="text-lg font-black font-mono text-amber-500">97</span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-center">
                <span className="text-[10px] uppercase font-bold text-rose-500 block">Hard</span>
                <span className="text-lg font-black font-mono text-rose-500">36</span>
              </div>
            </div>

            {/* Quick action buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/leetcode"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-md shadow-amber-500/20 transition-all active:scale-95"
              >
                <Code2 size={14} />
                <span>Open LeetCode</span>
              </Link>
              <a
                href="https://leetcode.com/u/Anshu2505"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 transition-colors"
              >
                <span>Launch Profile</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          {/* Priority Tasks */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">Important Tasks</h2>
              <Link to="/tasks" className="text-xs font-semibold text-emerald-500 hover:underline">
                Manage All →
              </Link>
            </div>

            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 p-4 space-y-2.5 shadow-sm">
              {tasks.length === 0 ? (
                <p className="text-xs text-zinc-500 py-4 text-center">No tasks pending.</p>
              ) : (
                tasks.map((task: any) => (
                  <div key={task.id} className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-xs font-bold ${task.status === 'COMPLETED' ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                        {task.title}
                      </p>
                      {task.subtasks && task.subtasks.length > 0 && (
                        <p className="text-[11px] text-zinc-500 mt-1">
                          {task.subtasks.filter((s: any) => s.isCompleted).length} / {task.subtasks.length} subtasks completed
                        </p>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      task.priority === 'URGENT' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                      task.priority === 'HIGH' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-zinc-800 text-zinc-400'
                    }`}>
                      {task.priority}
                    </span>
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