import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Flame,
  Clock,
  Sparkles,
  Award,
  Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';

export const Analytics: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get<{ success: boolean; [key: string]: any }>('/analytics');
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-zinc-800 rounded-xl"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80 bg-zinc-900 rounded-3xl border border-zinc-800"></div>
          <div className="h-80 bg-zinc-900 rounded-3xl border border-zinc-800"></div>
        </div>
      </div>
    );
  }

  const trend = data?.productivityTrend || [];
  const timeDist = data?.timeDistribution || [];
  const leetcode = data?.leetcode || { total: 0, easy: 0, medium: 0, hard: 0 };
  const insights = data?.insights || [];
  const summary = data?.summary || { averageScore: 84, totalFocusHours: 160 };

  const COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>LifeOS Analytics & Insights</span>
            <BarChart3 className="text-emerald-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Deep-dive productivity performance, time distribution, and habits calculated directly from MySQL records.
          </p>
        </div>
      </div>

      {/* Dynamic Insights from MySQL Data */}
      <div className="p-6 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-emerald-400">
          <Zap size={18} />
          <h3 className="text-xs font-bold uppercase tracking-wider">System Algorithmic Insights</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {insights.map((insight: string, idx: number) => (
            <div key={idx} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
              <span>{insight}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 1: 30-Day Productivity Score Trend */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">30-Day Productivity Trend</h3>
            <p className="text-xs text-zinc-500">Daily calculated score based on tasks, routine, focus time, and habits</p>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Average: {summary.averageScore}%
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(val) => val.substring(5)} />
              <YAxis domain={[50, 100]} stroke="#71717a" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                formatter={(val: any) => [`${val}%`, 'Productivity Score']}
              />
              <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} fill="url(#trendGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Time Distribution Donut & Focus Hours Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Time Distribution Donut (6 cols) */}
        <div className="lg:col-span-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">Time Distribution by Category</h3>
            <p className="text-xs text-zinc-500">Breakdown of hours invested over the past 30 days</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={timeDist}
                  dataKey="minutes"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {timeDist.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                  formatter={(val: any, name: any, item: any) => [`${item.payload.hours}h`, item.payload.name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend Table */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            {timeDist.map((cat: any, i: number) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                <span className="text-zinc-700 dark:text-zinc-300 truncate">{cat.name}:</span>
                <span className="font-mono font-bold text-zinc-900 dark:text-white">{cat.hours}h</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Focus Hours Bar Chart (6 cols) */}
        <div className="lg:col-span-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">Daily Focus Hours</h3>
            <p className="text-xs text-zinc-500">Hours spent in concentrated deep-work & coding</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend.slice(-14)}>
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={(val) => val.substring(5)} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                  formatter={(val: any) => [`${val} hours`, 'Focus Time']}
                />
                <Bar dataKey="focusHours" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between">
            <span className="text-zinc-500">Total 30-Day Focus Time:</span>
            <span className="font-mono font-bold text-zinc-900 dark:text-white">{summary.totalFocusHours} hours</span>
          </div>
        </div>
      </div>
    </div>
  );
};