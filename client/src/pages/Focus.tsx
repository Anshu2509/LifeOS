import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import confetti from 'canvas-confetti';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Bell,
  Sparkles,
  Flame,
  Clock
} from 'lucide-react';

export const Focus: React.FC = () => {
  const [mode, setMode] = useState<'25_5' | '50_10' | 'CUSTOM'>('25_5');
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [interruptions, setInterruptions] = useState(0);
  const [notes, setNotes] = useState('');
  const [stats, setStats] = useState<any>({ totalHours: 0, completedSessions: 0 });
  const [sessions, setSessions] = useState<any[]>([]);

  const fetchFocusHistory = async () => {
    try {
      const res = await api.get<{ success: boolean; stats: any; sessions: any[] }>('/focus');
      setStats(res.stats || {});
      setSessions(res.sessions || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFocusHistory();
  }, []);

  // Timer interval
  useEffect(() => {
    let interval: any = null;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && secondsLeft === 0) {
      // Session finished!
      setIsActive(false);
      handleFinishSession();
    }
    return () => clearInterval(interval);
  }, [isActive, secondsLeft]);

  const setTimerMode = (newMode: '25_5' | '50_10' | 'CUSTOM', mins: number) => {
    setIsActive(false);
    setMode(newMode);
    setTotalSeconds(mins * 60);
    setSecondsLeft(mins * 60);
  };

  const handleFinishSession = async () => {
    const durationMinutes = Math.round(totalSeconds / 60);
    try {
      await api.post('/focus', {
        mode: mode === '25_5' ? 'POMODORO_25_5' : mode === '50_10' ? 'POMODORO_50_10' : 'CUSTOM',
        durationMinutes,
        interruptions,
        notes: notes || 'Focused work block completed'
      });
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      alert(`🎉 Focus Session Complete! ${durationMinutes} minutes saved to MySQL.`);
      setNotes('');
      setInterruptions(0);
      setSecondsLeft(totalSeconds);
      await fetchFocusHistory();
    } catch (err) {
      console.error(err);
    }
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const progressPercent = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="text-center space-y-1">
        <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center justify-center gap-3">
          <span>LifeOS Focus Timer</span>
          <Timer className="text-amber-500" size={30} />
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
          Eliminate distractions with timed deep-work sprints directly connected to your productivity score.
        </p>
      </div>

      {/* Preset Modes */}
      <div className="flex justify-center gap-2">
        <button
          onClick={() => setTimerMode('25_5', 25)}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            mode === '25_5'
              ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          25 / 5 Pomodoro
        </button>
        <button
          onClick={() => setTimerMode('50_10', 50)}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            mode === '50_10'
              ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          50 / 10 Deep Work
        </button>
        <button
          onClick={() => setTimerMode('CUSTOM', 90)}
          className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${
            mode === 'CUSTOM'
              ? 'bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20'
              : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-400 hover:text-white'
          }`}
        >
          90m Ultra Sprint
        </button>
      </div>

      {/* Circular Timer Visual */}
      <div className="flex flex-col items-center justify-center p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 shadow-sm relative overflow-hidden">
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
          {/* Outer SVG Ring */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              className="text-zinc-100 dark:text-zinc-800"
              strokeWidth="6"
              stroke="currentColor"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              className="text-amber-500 transition-all duration-1000"
              strokeWidth="6"
              strokeDasharray={276}
              strokeDashoffset={276 - (276 * progressPercent) / 100}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
            />
          </svg>

          {/* Time Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="font-mono text-5xl sm:text-6xl font-black text-zinc-900 dark:text-white tracking-tight">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <span className="text-xs uppercase font-bold text-amber-500 tracking-widest mt-2">
              {isActive ? 'FOCUS IN PROGRESS' : 'READY TO SPRINT'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mt-8">
          <button
            onClick={() => setSecondsLeft(totalSeconds)}
            className="p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Reset Timer"
          >
            <RotateCcw size={18} />
          </button>

          <button
            onClick={() => setIsActive(!isActive)}
            className="px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-sm flex items-center gap-2 shadow-xl shadow-amber-500/20 active:scale-95 transition-all"
          >
            {isActive ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            <span>{isActive ? 'Pause Focus' : 'Start Focus'}</span>
          </button>

          <button
            onClick={() => setInterruptions(i => i + 1)}
            className="px-3 py-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-400 hover:text-rose-400"
            title="Record interruption"
          >
            <span>{interruptions} Distractions</span>
          </button>
        </div>

        {/* Notes input */}
        <div className="w-full max-w-sm mt-6">
          <input
            type="text"
            placeholder="Focus objective (e.g. LeetCode Trees, LifeOS APIs)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-center px-4 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Focus History */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-4 shadow-sm">
        <h3 className="text-base font-bold text-zinc-900 dark:text-white">Recent Focus Logs</h3>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
          {sessions.slice(0, 5).map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-xs font-mono">
                  {s.durationMinutes}m
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{s.notes || 'Focus session'}</h4>
                  <p className="text-[10px] text-zinc-500 font-mono">{new Date(s.startedAt).toLocaleString()}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-emerald-500">✓ Completed</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};