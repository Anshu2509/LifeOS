import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import confetti from 'canvas-confetti';
import {
  Check,
  Play,
  Pause,
  X,
  Edit2,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Filter,
  AlertCircle,
  Flame,
  Sun,
  GraduationCap,
  Code2,
  Laptop,
  Moon,
  Heart,
  ExternalLink,
  Github,
  Linkedin,
  Terminal,
  Award,
  Globe
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PlatformLinksBar } from '../components/common/PlatformLinksBar';
import { getLocalDateString, addDaysToDateString, formatReadableDate } from '../utils/date';

function parseTimeToMinutes(t?: string | null): number {
  if (!t) return 0;
  const match = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 0;
  let h = parseInt(match[1]);
  const m = parseInt(match[2]);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0; // Sharp 12:00 AM Midnight = 0 minutes!
  return h * 60 + m;
}

function calculateDuration(start: string, end: string): number {
  const s = parseTimeToMinutes(start);
  const e = parseTimeToMinutes(end);
  let diff = e - s;
  if (diff < 0) diff += 24 * 60; // wraps past midnight
  return diff > 0 ? diff : 30;
}

export const Today: React.FC = () => {
  const { user } = useAuth();
  const settings = user?.settings;
  const leetcodeUrl = settings?.leetcodeUrl || 'https://leetcode.com/u/Anshu2509';
  const githubUrl = settings?.githubUrl || 'https://github.com/Anshu2509';
  const linkedinUrl = settings?.linkedinUrl || 'https://www.linkedin.com/in/anshu-raj-687a46277/';
  const codeforcesUrl = settings?.codeforcesUrl || 'https://codeforces.com/profile/Anshu2509';
  const gfgUrl = settings?.gfgUrl || 'https://www.geeksforgeeks.org/user/anshuraj/';
  const portfolioUrl = settings?.portfolioUrl || 'https://anshu2509.github.io';

  const [currentDate, setCurrentDate] = useState<string>(getLocalDateString());
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit / Add Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newStartTime, setNewStartTime] = useState('12:00 AM');
  const [newEndTime, setNewEndTime] = useState('02:00 AM');
  const [newDuration, setNewDuration] = useState('120');

  const handleStartTimeChange = (val: string) => {
    setNewStartTime(val);
    const dur = calculateDuration(val, newEndTime);
    setNewDuration(String(dur));
  };

  const handleEndTimeChange = (val: string) => {
    setNewEndTime(val);
    const dur = calculateDuration(newStartTime, val);
    setNewDuration(String(dur));
  };

  const applyActivityPreset = (preset: { title: string; start: string; end: string; duration: number }) => {
    setNewTitle(preset.title);
    setNewStartTime(preset.start);
    setNewEndTime(preset.end);
    setNewDuration(String(preset.duration));
  };

  const fetchToday = async (dateStr: string) => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; [key: string]: any }>(`/today?date=${dateStr}`);
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToday(currentDate);
  }, [currentDate]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ONE-CLICK FAST COMPLETION (○ → ✓)
  const handleOneClickComplete = async (activity: any) => {
    try {
      const res = await api.post<any>(`/today/activities/${activity.id}/complete`, {
        actualDuration: activity.expectedDuration
      });

      // Optimistic instant state update
      setData((prev: any) => ({
        ...prev,
        breakdown: res.breakdown,
        activities: prev.activities.map((a: any) => a.id === activity.id ? res.activity : a)
      }));

      showToast(`✓ Completed "${activity.title}"! Productivity recalculated to ${res.breakdown.score}/100.`);

      // Check if all completed -> celebrate with confetti!
      const remaining = data.activities.filter((a: any) => a.id !== activity.id && a.status !== 'COMPLETED' && a.status !== 'SKIPPED');
      if (remaining.length === 0) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        showToast(`🎉 Incredible! You completed all activities for today!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Status Action (Start, Pause, Skip, Reset)
  const handleStatusChange = async (activityId: string, status: string) => {
    try {
      const res = await api.patch<any>(`/today/activities/${activityId}/status`, { status });
      setData((prev: any) => ({
        ...prev,
        breakdown: res.breakdown,
        activities: prev.activities.map((a: any) => a.id === activityId ? res.activity : a)
      }));
      showToast(`Status updated to ${status}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Activity
  const handleDelete = async (activityId: string) => {
    if (!window.confirm('Delete this activity from today?')) return;
    try {
      await api.delete(`/today/activities/${activityId}`);
      setData((prev: any) => ({
        ...prev,
        activities: prev.activities.filter((a: any) => a.id !== activityId)
      }));
      showToast('Activity deleted');
    } catch (err) {
      console.error(err);
    }
  };

  // Add Custom Activity
  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<any>('/today/activities', {
        title: newTitle,
        startTime: newStartTime,
        endTime: newEndTime,
        expectedDuration: parseInt(newDuration) || 60,
        scheduledDate: currentDate
      });
      setIsAddModalOpen(false);
      setNewTitle('');
      await fetchToday(currentDate);
      showToast('New activity added to schedule');
    } catch (err) {
      console.error(err);
    }
  };

  const isTodayDate = currentDate === getLocalDateString();

  // Live Midnight Watcher: The moment user's clock hits 12:00:00 AM midnight, automatically rollover to the new day!
  useEffect(() => {
    const checkMidnight = () => {
      const nowToday = getLocalDateString();
      if (isTodayDate && currentDate !== nowToday) {
        setCurrentDate(nowToday);
        showToast('🌙 Midnight reached! Switched timeline to new day.');
      }
    };
    const timer = setInterval(checkMidnight, 1000);
    return () => clearInterval(timer);
  }, [currentDate, isTodayDate]);

  // Date Navigation
  const changeDate = (days: number) => {
    const nextDate = addDaysToDateString(currentDate, days);
    setCurrentDate(nextDate);
  };

  const breakdown = data?.breakdown || { score: 84, routineCompletionRate: 0.78, totalFocusMinutes: 342 };
  const activities = data?.activities || [];

  const filteredActivities = activities
    .filter((a: any) => {
      if (categoryFilter === 'ALL') return true;
      if (categoryFilter === 'PENDING') return a.status === 'NOT_STARTED' || a.status === 'IN_PROGRESS';
      if (categoryFilter === 'COMPLETED') return a.status === 'COMPLETED';
      return a.category?.name === categoryFilter;
    })
    .sort((a: any, b: any) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

  const completedCount = activities.filter((a: any) => a.status === 'COMPLETED').length;
  const totalCount = activities.length;

  return (
    <div className="space-y-6 relative">
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-zinc-900 border border-emerald-500/30 text-white shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-200">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
          <span className="text-xs font-semibold text-emerald-300">{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Date Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
              Today's Routine Timeline
            </h1>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              Heart of LifeOS
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1">
              <span>🌙</span> 12:00 AM Midnight Day-Start
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Plan your complete day, execute activities, and record what you actually did.
          </p>
        </div>

        {/* Date Navigator */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1 shadow-sm">
            <button
              onClick={() => changeDate(-1)}
              className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
              title="Previous Day"
            >
              <ChevronLeft size={16} />
            </button>

            <span className="px-3 text-xs font-mono font-bold text-zinc-900 dark:text-white min-w-[120px] text-center">
              {isTodayDate ? `Today (${formatReadableDate(currentDate)})` : formatReadableDate(currentDate)}
            </span>

            <button
              onClick={() => changeDate(1)}
              className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
              title="Next Day"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {!isTodayDate && (
            <button
              onClick={() => setCurrentDate(getLocalDateString())}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300"
            >
              Back to Today
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>Add Activity</span>
          </button>
        </div>
      </div>

      {/* Connected Coding & Developer Profiles Banner */}
      <PlatformLinksBar variant="banner" />

      {/* Progress & Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 shadow-sm">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Routine Progress</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-zinc-900 dark:text-white flex items-baseline gap-2">
            <span>{Math.round((breakdown.routineCompletionRate || 0) * 100)}%</span>
            <span className="text-xs text-zinc-500 font-sans font-normal">({completedCount}/{totalCount})</span>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.round((breakdown.routineCompletionRate || 0) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Productivity Score</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-emerald-500 flex items-baseline gap-1">
            <span>{breakdown.score}</span>
            <span className="text-xs text-zinc-500 font-sans font-normal">/ 100</span>
          </div>
          <p className="text-[10px] text-zinc-500">Live updated with every action</p>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Focus</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-zinc-900 dark:text-white">
            {Math.floor((breakdown.totalFocusMinutes || 0) / 60)}h {(breakdown.totalFocusMinutes || 0) % 60}m
          </div>
          <p className="text-[10px] text-zinc-500">Coding + College + Study</p>
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Coding Time</span>
          <div className="text-xl sm:text-2xl font-black font-mono text-amber-500">
            {Math.floor((breakdown.codingMinutes || 0) / 60)}h {(breakdown.codingMinutes || 0) % 60}m
          </div>
          <p className="text-[10px] text-zinc-500">LeetCode & Full Stack</p>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-medium scrollbar-none">
        <span className="text-zinc-400 text-[11px] font-semibold flex items-center gap-1 shrink-0">
          <Filter size={13} /> Filter:
        </span>
        {['ALL', 'PENDING', 'COMPLETED', 'Morning Routine', 'College', 'Coding & LeetCode', 'Development', 'Skill Development', 'Night Routine'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl shrink-0 transition-all ${
              categoryFilter === cat
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-bold shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* THE HEART: VERTICAL ROUTINE TIMELINE */}
      <div className="relative pl-6 sm:pl-8 before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-zinc-200 dark:before:bg-zinc-800 space-y-4">
        {filteredActivities.length === 0 ? (
          <div className="p-8 text-center rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
            <p className="text-sm font-semibold text-zinc-500">No activities match your current filter.</p>
          </div>
        ) : (
          filteredActivities.map((activity: any, idx: number) => {
            const isCompleted = activity.status === 'COMPLETED';
            const isInProgress = activity.status === 'IN_PROGRESS';
            const isSkipped = activity.status === 'SKIPPED';
            const isPending = activity.status === 'NOT_STARTED';

            const titleLower = (activity.title || '').toLowerCase();
            const catLower = (activity.category?.name || '').toLowerCase();
            const isCodingOrLeetcode = titleLower.includes('leetcode') || titleLower.includes('dsa') || titleLower.includes('coding') || catLower.includes('coding') || catLower.includes('leetcode');
            const isDevOrProject = titleLower.includes('dev') || titleLower.includes('project') || titleLower.includes('github') || titleLower.includes('stack') || catLower.includes('development');
            const isSkillOrCareer = titleLower.includes('skill') || titleLower.includes('career') || titleLower.includes('network') || catLower.includes('skill') || catLower.includes('career');

            return (
              <div key={activity.id} className="relative group">
                {/* Timeline node icon */}
                <div
                  className={`absolute -left-6 sm:-left-8 top-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
                      : isInProgress
                      ? 'bg-amber-500 border-amber-500 text-white animate-pulse'
                      : isSkipped
                      ? 'bg-zinc-400 border-zinc-400 text-white'
                      : 'bg-white dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 text-zinc-400'
                  }`}
                >
                  {isCompleted ? <Check size={13} strokeWidth={3} /> : <span className="w-1.5 h-1.5 rounded-full bg-current"></span>}
                </div>

                {/* Timeline Activity Card */}
                <div
                  className={`p-4 sm:p-5 rounded-3xl border transition-all ${
                    isCompleted
                      ? 'bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800/60 opacity-85'
                      : isInProgress
                      ? 'bg-white dark:bg-zinc-900 border-emerald-500/40 shadow-lg shadow-emerald-500/5 ring-1 ring-emerald-500/30'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-sm'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Check trigger + Details */}
                    <div className="flex items-start gap-4 min-w-0">
                      {/* One-Click Complete Button (○ → ✓) */}
                      <button
                        onClick={() => handleOneClickComplete(activity)}
                        disabled={isCompleted}
                        className={`w-7 h-7 mt-0.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                          isCompleted
                            ? 'bg-emerald-500 border-emerald-500 text-white cursor-default'
                            : 'border-zinc-400 dark:border-zinc-600 hover:border-emerald-500 hover:scale-110 active:scale-95'
                        }`}
                        title={isCompleted ? "Completed" : "Click to mark completed"}
                      >
                        {isCompleted && <Check size={15} strokeWidth={3} />}
                      </button>

                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {activity.startTime} {activity.endTime ? `– ${activity.endTime}` : ''}
                          </span>

                          <h3 className={`text-sm sm:text-base font-bold ${isCompleted ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-white'}`}>
                            {activity.title}
                          </h3>

                          {/* Status Badge */}
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isCompleted
                                ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                : isInProgress
                                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse'
                                : isSkipped
                                ? 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20'
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                            }`}
                          >
                            {activity.status.replace('_', ' ')}
                          </span>
                        </div>

                        {/* Extra notes / metadata */}
                        <div className="flex items-center gap-3 text-xs text-zinc-500 flex-wrap">
                          {activity.category && (
                            <span className="flex items-center gap-1 font-medium text-zinc-600 dark:text-zinc-300">
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activity.category.color || '#10b981' }}></span>
                              <span>{activity.category.name}</span>
                            </span>
                          )}

                          <span>•</span>
                          <span className="font-mono">
                            {activity.actualDuration > 0 ? `${activity.actualDuration}m logged` : `${activity.expectedDuration}m scheduled`}
                          </span>

                          {activity.notes && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-500 font-semibold">{activity.notes}</span>
                            </>
                          )}
                        </div>

                        {/* Contextual Direct 1-Click Platform Launch Buttons */}
                        {(isCodingOrLeetcode || isDevOrProject || isSkillOrCareer) && (
                          <div className="flex items-center gap-2 pt-1.5 flex-wrap">
                            {isCodingOrLeetcode && (
                              <>
                                <a
                                  href={leetcodeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-xs font-bold transition-all hover:scale-105 shadow-sm"
                                >
                                  <Code2 size={13} />
                                  <span>Open LeetCode (@Anshu2509)</span>
                                  <ExternalLink size={11} />
                                </a>
                                <a
                                  href={gfgUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-medium transition-all hover:scale-105"
                                >
                                  <Award size={12} />
                                  <span>GFG</span>
                                  <ExternalLink size={10} />
                                </a>
                                <a
                                  href={codeforcesUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 text-xs font-medium transition-all hover:scale-105"
                                >
                                  <Terminal size={12} />
                                  <span>Codeforces</span>
                                  <ExternalLink size={10} />
                                </a>
                              </>
                            )}
                            {isDevOrProject && (
                              <a
                                href={githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 text-xs font-bold transition-all hover:scale-105 shadow-sm"
                              >
                                <Github size={13} />
                                <span>Open GitHub (@Anshu2509)</span>
                                <ExternalLink size={11} />
                              </a>
                            )}
                            {isSkillOrCareer && (
                              <a
                                href={linkedinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 text-xs font-bold transition-all hover:scale-105 shadow-sm"
                              >
                                <Linkedin size={13} />
                                <span>Open LinkedIn Profile</span>
                                <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Actions (Start, Pause, Skip, Delete) */}
                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      {!isCompleted && !isInProgress && (
                        <button
                          onClick={() => handleStatusChange(activity.id, 'IN_PROGRESS')}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-xs font-semibold transition-colors"
                          title="Start this activity"
                        >
                          <Play size={12} fill="currentColor" />
                          <span>Start</span>
                        </button>
                      )}

                      {isInProgress && (
                        <>
                          <button
                            onClick={() => handleOneClickComplete(activity)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-sm"
                          >
                            <Check size={13} strokeWidth={3} />
                            <span>Complete</span>
                          </button>
                          <button
                            onClick={() => handleStatusChange(activity.id, 'NOT_STARTED')}
                            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800"
                            title="Pause"
                          >
                            <Pause size={14} />
                          </button>
                        </>
                      )}

                      {!isCompleted && (
                        <button
                          onClick={() => handleStatusChange(activity.id, 'SKIPPED')}
                          className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
                          title="Skip activity"
                        >
                          <X size={15} />
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(activity.id)}
                        className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Activity Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-6 relative">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-3">Add Activity to Schedule</h3>

            {/* Quick Presets for 1-Click Fill */}
            <div className="mb-4 space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Quick Presets (Click to Auto-Fill)
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'Midnight LeetCode & DSA Problem Solving', start: '12:00 AM', end: '02:00 AM', duration: 120 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  🌙 Midnight LeetCode (12:00 AM – 02:00 AM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'Full-Stack Project Dev Sprint', start: '02:00 AM', end: '03:30 AM', duration: 90 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  🚀 Midnight Dev (02:00 AM – 03:30 AM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'Deep Sleep & Recovery', start: '03:30 AM', end: '08:45 AM', duration: 315 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  😴 Sleep (03:30 AM – 08:45 AM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'College Classes & Academic Lectures', start: '09:30 AM', end: '01:00 PM', duration: 210 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  🎓 College (09:30 AM – 01:00 PM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'Lunch Break & Campus Rest', start: '01:00 PM', end: '02:00 PM', duration: 60 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  🍱 Lunch (01:00 PM – 02:00 PM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'College Labs / Practicals / Library', start: '02:00 PM', end: '04:00 PM', duration: 120 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  🔬 Labs (02:00 PM – 04:00 PM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'Evening LeetCode POTD & Revision', start: '04:30 PM', end: '06:00 PM', duration: 90 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  💻 LeetCode POTD (04:30 PM – 06:00 PM)
                </button>
                <button
                  type="button"
                  onClick={() => applyActivityPreset({ title: 'Dev Project Coding & Tech Exploration', start: '07:30 PM', end: '10:00 PM', duration: 150 })}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                >
                  🛠️ Dev Sprint (07:30 PM – 10:00 PM)
                </button>
              </div>
            </div>

            <form onSubmit={handleAddActivity} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mock Technical Interview Practice"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={newStartTime}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    placeholder="12:00 AM"
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-800 bg-zinc-950 text-emerald-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">End Time</label>
                  <input
                    type="text"
                    value={newEndTime}
                    onChange={(e) => handleEndTimeChange(e.target.value)}
                    placeholder="02:00 AM"
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-800 bg-zinc-950 text-emerald-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Duration (m)</label>
                  <input
                    type="number"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400 hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 flex items-center gap-1.5"
                >
                  <Check size={14} />
                  <span>Add to Timeline</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};