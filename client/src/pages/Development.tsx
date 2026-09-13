import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Laptop,
  Plus,
  CheckCircle2,
  Clock,
  Sparkles,
  Terminal,
  Calendar,
  Layers
} from 'lucide-react';

export const Development: React.FC = () => {
  const [stats, setStats] = useState<any>({ totalHours: 0, technologiesCount: 0, masteredCount: 0 });
  const [topics, setTopics] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLogOpen, setIsLogOpen] = useState(false);

  // Form states
  const [technology, setTechnology] = useState('React');
  const [topicCovered, setTopicCovered] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('90');
  const [notes, setNotes] = useState('');

  const fetchDevData = async () => {
    try {
      const res = await api.get<{ success: boolean; stats: any; topics: any[]; sessions: any[] }>('/development');
      setStats(res.stats || {});
      setTopics(res.topics || []);
      setSessions(res.sessions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevData();
  }, []);

  const handleLogSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/development/sessions', {
        technology,
        topicCovered,
        durationMinutes: parseInt(durationMinutes) || 60,
        notes
      });
      setIsLogOpen(false);
      setTopicCovered('');
      setNotes('');
      await fetchDevData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Development & Tech Stack Tracker</span>
            <Laptop className="text-violet-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track mastery of full-stack engineering skills, log project coding sessions, and record progress.
          </p>
        </div>

        <button
          onClick={() => setIsLogOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
        >
          <Plus size={15} />
          <span>Log Dev Session</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Dev Time</span>
          <div className="text-3xl font-black text-zinc-900 dark:text-white font-mono mt-1">
            {stats.totalHours} hours
          </div>
          <p className="text-xs text-zinc-500 mt-1">Logged across all technologies</p>
        </div>

        <div className="p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Tracked Technologies</span>
          <div className="text-3xl font-black text-violet-500 font-mono mt-1">
            {stats.technologiesCount}
          </div>
          <p className="text-xs text-zinc-500 mt-1">MERN, TypeScript, MySQL, Git</p>
        </div>

        <div className="p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Mastered Stack</span>
          <div className="text-3xl font-black text-emerald-500 font-mono mt-1">
            {stats.masteredCount}
          </div>
          <p className="text-xs text-zinc-500 mt-1">High proficiency status</p>
        </div>
      </div>

      {/* Technologies Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Technologies & Progress</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {topics.map((t) => (
            <div
              key={t.id}
              className="p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Terminal size={15} className="text-emerald-500" />
                  <span>{t.technology}</span>
                </h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  t.status === 'MASTERED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  {t.status}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">Total: {+(t.totalMinutes / 60).toFixed(1)}h</span>
                  <span className="font-bold text-emerald-500">{t.progress}%</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${t.progress}%` }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">Recent Development Sessions</h2>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
          {sessions.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md">
                    {s.technology}
                  </span>
                  <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">{s.topicCovered}</h4>
                </div>
                {s.notes && <p className="text-[11px] text-zinc-500 mt-1">{s.notes}</p>}
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-mono font-bold text-emerald-500">{s.durationMinutes}m</span>
                <p className="text-[10px] text-zinc-500 font-mono">{s.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {isLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-white mb-4">Log Development Session</h3>
            <form onSubmit={handleLogSession} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Technology</label>
                <select
                  value={technology}
                  onChange={(e) => setTechnology(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                >
                  <option value="React">React</option>
                  <option value="Node.js & Express">Node.js & Express</option>
                  <option value="MySQL & Prisma ORM">MySQL & Prisma ORM</option>
                  <option value="TypeScript">TypeScript</option>
                  <option value="Git & GitHub Workflows">Git & GitHub Workflows</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Topic Covered</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Building Custom React Hooks & Context"
                  value={topicCovered}
                  onChange={(e) => setTopicCovered(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Session Notes</label>
                <textarea
                  placeholder="Architectural choices, lessons learned, bugs squashed..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsLogOpen(false)} className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white">
                  Save Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};