import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Sparkles,
  Plus,
  Flame,
  CheckCircle2,
  Clock,
  Award,
  Trash2,
  X,
  Check,
  Target,
  BookOpen,
  TrendingUp
} from 'lucide-react';
import { getLocalDateString } from '../utils/date';

const SKILL_CATEGORIES = [
  'Technical & Coding',
  'Aptitude & Reasoning',
  'Soft Skills & HR',
  'Interview Preparation',
  'Resume & Projects',
  'Core Engineering'
];

const POPULAR_SKILL_PRESETS = [
  { name: 'Quantitative Aptitude', category: 'Aptitude & Reasoning', goal: 150 },
  { name: 'Logical Reasoning', category: 'Aptitude & Reasoning', goal: 120 },
  { name: 'Communication & Verbal Skills', category: 'Soft Skills & HR', goal: 90 },
  { name: 'System Design Fundamentals', category: 'Technical & Coding', goal: 180 },
  { name: 'Technical Mock Interview Prep', category: 'Interview Preparation', goal: 120 },
  { name: 'HR & Behavioral Questions', category: 'Interview Preparation', goal: 90 },
  { name: 'Resume & Portfolio Building', category: 'Resume & Projects', goal: 60 },
  { name: 'DBMS & SQL Mastery', category: 'Technical & Coding', goal: 120 }
];

export const Skills: React.FC = () => {
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Log Practice Session Modal
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Technical & Coding');
  const [duration, setDuration] = useState('45');
  const [topics, setTopics] = useState('');
  const [notes, setNotes] = useState('');
  const [submittingLog, setSubmittingLog] = useState(false);

  // Add New Skill Modal
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Technical & Coding');
  const [newSkillGoal, setNewSkillGoal] = useState('120');
  const [submittingSkill, setSubmittingSkill] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchSkills = async () => {
    try {
      const res = await api.get<{ success: boolean; skills: any[] }>('/skills');
      setSkills(res.skills || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  // Open Log modal pre-filled
  const openLogModalForSkill = (skillName?: string, category?: string) => {
    setSkillInput(skillName || (skills.length > 0 ? skills[0].name : 'Quantitative Aptitude'));
    if (category) setCategoryInput(category);
    setDuration('45');
    setTopics('');
    setNotes('');
    setIsLogOpen(true);
  };

  // Log Practice Session (auto-creates skill if not existing)
  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillInput.trim()) return;
    setSubmittingLog(true);

    try {
      await api.post('/skills/log-session', {
        skillName: skillInput.trim(),
        category: categoryInput,
        durationMinutes: parseInt(duration) || 45,
        topicsCovered: topics.trim(),
        notes: notes.trim(),
        date: getLocalDateString()
      });

      setIsLogOpen(false);
      setTopics('');
      setNotes('');
      await fetchSkills();
      showToast(`Logged ${duration}m practice for "${skillInput.trim()}"!`);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to log skill session', 'error');
    } finally {
      setSubmittingLog(false);
    }
  };

  // Add New Skill Tracker
  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setSubmittingSkill(true);

    try {
      const res = await api.post<any>('/skills', {
        name: newSkillName.trim(),
        category: newSkillCategory,
        weeklyGoalMinutes: parseInt(newSkillGoal) || 120
      });

      setIsAddSkillOpen(false);
      setNewSkillName('');
      await fetchSkills();
      showToast(res.message || `Created skill tracker "${newSkillName.trim()}"!`);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to create skill tracker', 'error');
    } finally {
      setSubmittingSkill(false);
    }
  };

  // Delete Skill
  const handleDeleteSkill = async (skillId: string, name: string) => {
    if (!window.confirm(`Delete skill tracker "${name}" and all its logs?`)) return;
    try {
      await api.delete(`/skills/${skillId}`);
      setSkills(skills.filter(s => s.id !== skillId));
      showToast(`Deleted skill "${name}"`);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to delete skill', 'error');
    }
  };

  // Quick 1-click starter template
  const handleAddPresetSkill = async (preset: { name: string; category: string; goal: number }) => {
    try {
      const res = await api.post<any>('/skills', {
        name: preset.name,
        category: preset.category,
        weeklyGoalMinutes: preset.goal
      });
      await fetchSkills();
      showToast(res.message || `Added "${preset.name}"!`);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || `Could not add "${preset.name}"`, 'error');
    }
  };

  return (
    <div className="space-y-8 relative">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-zinc-900 border text-white shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5 duration-200 ${
            toast.type === 'error' ? 'border-rose-500/40 text-rose-200' : 'border-emerald-500/30 text-emerald-200'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-rose-400' : 'bg-emerald-400 animate-ping'}`}></div>
          <span className={`text-xs font-semibold ${toast.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}`}>
            {toast.message}
          </span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
              <span>Skill Development & Placement Tracker</span>
              <Sparkles className="text-pink-500" size={26} />
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Type any custom skill (Aptitude, System Design, Communication, Mock Interviews) to track practice hours and placement readiness.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              setNewSkillName('');
              setNewSkillCategory('Technical & Coding');
              setNewSkillGoal('120');
              setIsAddSkillOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold transition-all border border-zinc-200 dark:border-zinc-700 active:scale-95"
          >
            <Plus size={14} />
            <span>Add Skill</span>
          </button>

          <button
            onClick={() => openLogModalForSkill()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
          >
            <Clock size={14} />
            <span>Log Practice Session</span>
          </button>
        </div>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs font-semibold text-zinc-400">Loading skills...</div>
      ) : skills.length === 0 ? (
        <div className="p-8 sm:p-12 text-center rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-pink-500/10 text-pink-500 border border-pink-500/20 flex items-center justify-center mx-auto">
            <Sparkles size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">No skills added yet</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Type any skill you are practicing for campus placements, interviews, or engineering mastery.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Or click to add popular placement skills:
            </span>
            <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto pt-1">
              {POPULAR_SKILL_PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => handleAddPresetSkill(p)}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500/10 hover:border-emerald-500/30 text-zinc-700 dark:text-zinc-300 text-xs font-medium border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5 transition-all"
                >
                  <Plus size={12} className="text-emerald-500" />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4 relative group hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20">
                    {skill.category || 'General'}
                  </span>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white mt-1.5">{skill.name}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-xs font-bold font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full">
                    <Flame size={12} fill="currentColor" />
                    <span>{skill.currentStreak}d</span>
                  </div>
                  <button
                    onClick={() => handleDeleteSkill(skill.id, skill.name)}
                    className="p-1 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete skill"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-zinc-400">Total: {+(skill.totalInvestedMinutes / 60).toFixed(1)}h</span>
                  <span className="font-bold text-pink-500">{skill.progressPercentage || 0}%</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-pink-500 to-rose-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, skill.progressPercentage || 0)}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500">
                <span>Goal: {skill.weeklyGoalMinutes}m / wk</span>
                <button
                  onClick={() => openLogModalForSkill(skill.name, skill.category)}
                  className="flex items-center gap-1 text-emerald-500 font-bold hover:text-emerald-400 transition-colors"
                >
                  <Plus size={13} />
                  <span>Log Session</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================= */}
      {/* ⏱️ LOG PRACTICE SESSION MODAL (TYPE ANY SKILL DIRECTLY) */}
      {/* ========================================================= */}
      {isLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 relative shadow-2xl">
            <button
              onClick={() => setIsLogOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-lg"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400 border border-pink-500/20">
                <Clock size={16} />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Log Skill Development Session</h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Type <strong className="text-zinc-300">any skill name</strong> freely. LifeOS creates it automatically if it's new.
            </p>

            <form onSubmit={handleLog} className="space-y-4">
              {/* Skill Name Input (TEXT INPUT, NOT JUST DROPDOWN) */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">
                  Skill Name <span className="text-emerald-500 font-normal">(Type anything freely)</span> *
                </label>
                <input
                  type="text"
                  required
                  list="skills-autocomplete"
                  placeholder="e.g. Quantitative Aptitude, System Design, Communication..."
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-pink-500"
                />
                <datalist id="skills-autocomplete">
                  {skills.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                  {POPULAR_SKILL_PRESETS.map((p) => (
                    <option key={p.name} value={p.name} />
                  ))}
                </datalist>

                {/* Quick Fill Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] text-zinc-500 self-center">Quick:</span>
                  {['Aptitude & Quant', 'Communication', 'System Design', 'Mock Interview', 'SQL & DBMS'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSkillInput(preset)}
                      className="px-2 py-0.5 text-[11px] rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-pink-400 hover:bg-pink-500/10 border border-zinc-200 dark:border-zinc-700 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category & Duration */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Category</label>
                  <select
                    value={categoryInput}
                    onChange={(e) => setCategoryInput(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-pink-500"
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Duration (minutes)</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      required
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-pink-400 focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>
              </div>

              {/* Duration Quick Picks */}
              <div className="flex items-center gap-1.5">
                {['30', '45', '60', '90', '120'].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDuration(mins)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-lg border transition-colors ${
                      duration === mins
                        ? 'bg-pink-500 text-white border-pink-500'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700 hover:text-white'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              {/* Topics Covered */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Topics Practiced *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Time & Distance problems, Mock intro, STAR method"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              {/* Optional Notes */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Takeaways & Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Mastered shortcut formulas for speed, need revision on ratios"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-pink-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsLogOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingLog}
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 flex items-center gap-1.5 transition-all"
                >
                  <Check size={14} />
                  <span>{submittingLog ? 'Saving...' : 'Save Session'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🎯 ADD NEW SKILL TRACKER MODAL */}
      {/* ========================================================= */}
      {isAddSkillOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 relative shadow-2xl">
            <button
              onClick={() => setIsAddSkillOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-lg"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Target size={16} />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Add New Skill Tracker</h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Create a dedicated goal and streak tracker for any competency.
            </p>

            <form onSubmit={handleCreateSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Skill Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quantitative Aptitude, Communication, System Design..."
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Category</label>
                <select
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Weekly Target (Minutes)</label>
                <input
                  type="number"
                  value={newSkillGoal}
                  onChange={(e) => setNewSkillGoal(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-indigo-400 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">120m = 2 hours/week, 180m = 3 hours/week</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddSkillOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingSkill}
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 flex items-center gap-1.5 transition-all"
                >
                  <Plus size={14} />
                  <span>{submittingSkill ? 'Creating...' : 'Create Skill Tracker'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
