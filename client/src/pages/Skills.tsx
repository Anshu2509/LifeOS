import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Sparkles,
  Plus,
  Flame,
  CheckCircle2,
  Clock,
  MessageSquare,
  Calculator,
  Brain,
  Award
} from 'lucide-react';

export const Skills: React.FC = () => {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [duration, setDuration] = useState('45');
  const [topics, setTopics] = useState('');

  const fetchSkills = async () => {
    try {
      const res = await api.get<{ success: boolean; skills: any[] }>('/skills');
      setSkills(res.skills || []);
      if (res.skills?.length > 0 && !selectedSkill) {
        setSelectedSkill(res.skills[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/skills/${selectedSkill}/sessions`, {
        durationMinutes: parseInt(duration) || 45,
        topicsCovered: topics
      });
      setIsLogOpen(false);
      setTopics('');
      await fetchSkills();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Skill Development & Placement Tracker</span>
            <Sparkles className="text-pink-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Communication skills, Aptitude, Logical Reasoning, Interview Preparation, and Resume branding in MySQL.
          </p>
        </div>

        <button
          onClick={() => setIsLogOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
        >
          <Plus size={15} />
          <span>Log Practice Session</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  {skill.category}
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white mt-1.5">{skill.name}</h3>
              </div>

              <div className="flex items-center gap-1 text-xs font-bold font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full">
                <Flame size={12} fill="currentColor" />
                <span>{skill.currentStreak}d</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-400">Total: {+(skill.totalInvestedMinutes / 60).toFixed(1)}h</span>
                <span className="font-bold text-pink-500">{skill.progressPercentage}%</span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="bg-pink-500 h-full rounded-full transition-all duration-500" style={{ width: `${skill.progressPercentage}%` }}></div>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
              <span>Goal: {skill.weeklyGoalMinutes}m / wk</span>
              <span className="text-emerald-500 font-semibold">{skill.sessions?.length || 0} sessions logged</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-white mb-4">Log Skill Development Session</h3>
            <form onSubmit={handleLog} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Skill</label>
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                >
                  {skills.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Topics Practiced</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Time & Distance problems, Mock intro"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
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