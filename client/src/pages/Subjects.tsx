import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  BookOpen,
  Plus,
  CheckCircle2,
  Clock,
  Check,
  Cpu,
  Layers,
  Database,
  Wifi,
  BookmarkCheck,
  Trash2,
  X,
  Sparkles,
  Terminal,
  Code2
} from 'lucide-react';

export const Subjects: React.FC = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Log Study Session Modal
  const [isStudyOpen, setIsStudyOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [studyNotes, setStudyNotes] = useState('');

  // Add Subject Modal
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubIcon, setNewSubIcon] = useState('BookOpen');
  const [newSubDesc, setNewSubDesc] = useState('');
  const [subjectSubmitting, setSubjectSubmitting] = useState(false);

  // Inline Add Topic per Subject: { [subjectId]: title }
  const [newTopicTitles, setNewTopicTitles] = useState<Record<string, string>>({});
  const [newTopicStatuses, setNewTopicStatuses] = useState<Record<string, string>>({});

  const fetchSubjects = async () => {
    try {
      const res = await api.get<{ success: boolean; subjects: any[] }>('/subjects');
      setSubjects(res.subjects || []);
      if (res.subjects?.length > 0 && !selectedSubject) {
        setSelectedSubject(res.subjects[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    setSubjectSubmitting(true);
    try {
      const res = await api.post<any>('/subjects', {
        name: newSubName.trim(),
        code: newSubCode.trim() || 'CS',
        icon: newSubIcon,
        description: newSubDesc
      });
      setSubjects([...subjects, { ...res.subject, topics: [], studySessions: [], progressPercentage: 0, totalTimeMinutes: 0 }]);
      setIsAddSubjectOpen(false);
      setNewSubName('');
      setNewSubCode('');
      setNewSubDesc('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubjectSubmitting(false);
    }
  };

  const handleDeleteSubject = async (subjectId: string) => {
    try {
      await api.delete(`/subjects/${subjectId}`);
      setSubjects(subjects.filter(s => s.id !== subjectId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTopic = async (subjectId: string) => {
    const title = (newTopicTitles[subjectId] || '').trim();
    if (!title) return;
    const status = newTopicStatuses[subjectId] || 'NOT_STARTED';

    try {
      const res = await api.post<any>(`/subjects/${subjectId}/topics`, { title, status });
      setSubjects(subjects.map(s => {
        if (s.id === subjectId) {
          const updatedTopics = [...(s.topics || []), res.topic];
          const completed = updatedTopics.filter(t => t.status === 'COMPLETED').length;
          const progress = Math.round((completed / updatedTopics.length) * 100);
          return {
            ...s,
            progressPercentage: progress,
            topics: updatedTopics
          };
        }
        return s;
      }));
      setNewTopicTitles({ ...newTopicTitles, [subjectId]: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTopic = async (subjectId: string, topicId: string) => {
    try {
      const res = await api.delete<any>(`/subjects/topics/${topicId}`);
      setSubjects(subjects.map(s => {
        if (s.id === subjectId) {
          const remainingTopics = (s.topics || []).filter((t: any) => t.id !== topicId);
          return {
            ...s,
            progressPercentage: res.progressPercentage !== undefined ? res.progressPercentage : s.progressPercentage,
            topics: remainingTopics
          };
        }
        return s;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCycleTopicStatus = async (subjectId: string, topicId: string, currentStatus: string) => {
    const cycleMap: Record<string, string> = {
      'NOT_STARTED': 'IN_PROGRESS',
      'IN_PROGRESS': 'COMPLETED',
      'COMPLETED': 'REVISION_NEEDED',
      'REVISION_NEEDED': 'NOT_STARTED'
    };
    const nextStatus = cycleMap[currentStatus] || 'COMPLETED';

    try {
      const res = await api.patch<any>(`/subjects/topics/${topicId}`, { status: nextStatus });
      setSubjects(subjects.map(s => {
        if (s.id === subjectId) {
          return {
            ...s,
            progressPercentage: res.progressPercentage,
            topics: s.topics.map((t: any) => t.id === topicId ? res.topic : t)
          };
        }
        return s;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/subjects/${selectedSubject}/sessions`, {
        durationMinutes: parseInt(durationMinutes) || 45,
        notes: studyNotes
      });
      setIsStudyOpen(false);
      setStudyNotes('');
      await fetchSubjects();
    } catch (err) {
      console.error(err);
    }
  };

  const getSubjectIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu': return <Cpu size={20} />;
      case 'Layers': return <Layers size={20} />;
      case 'Database': return <Database size={20} />;
      case 'Wifi':
      case 'Network': return <Wifi size={20} />;
      case 'Terminal': return <Terminal size={20} />;
      case 'Code2': return <Code2 size={20} />;
      case 'Sparkles': return <Sparkles size={20} />;
      default: return <BookOpen size={20} />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Computer Fundamentals & Subject Tracker</span>
            <BookOpen className="text-indigo-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Add custom subjects, manage syllabus topics, track completion, and log revision sessions directly in MySQL.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddSubjectOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>Add Subject</span>
          </button>
          <button
            onClick={() => setIsStudyOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
          >
            <Clock size={15} />
            <span>Log Study Session</span>
          </button>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {subjects.map((sub) => (
          <div
            key={sub.id}
            className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-5"
          >
            {/* Subject Card Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 shadow-inner">
                  {getSubjectIcon(sub.icon)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">{sub.name}</h3>
                  <p className="text-xs text-zinc-500">{sub.code || 'Core'} • {+((sub.totalTimeMinutes || 0) / 60).toFixed(1)}h logged</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-indigo-400">
                  {sub.progressPercentage || 0}%
                </span>
                <button
                  type="button"
                  onClick={() => handleDeleteSubject(sub.id)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Delete Subject from MySQL"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${sub.progressPercentage || 0}%` }}
              ></div>
            </div>

            {/* Syllabus Topic Checklist */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                <span>Syllabus Topics ({(sub.topics || []).length})</span>
                <span className="text-[10px] text-zinc-500 lowercase font-normal">click badge to cycle status</span>
              </div>

              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {(sub.topics || []).length === 0 ? (
                  <p className="text-xs text-zinc-500 italic py-2 text-center">No topics added yet. Add your first topic below!</p>
                ) : (
                  (sub.topics || []).map((topic: any) => {
                    const isDone = topic.status === 'COMPLETED';
                    const isInProgress = topic.status === 'IN_PROGRESS';
                    const isRevision = topic.status === 'REVISION_NEEDED';

                    return (
                      <div
                        key={topic.id}
                        className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                          isDone
                            ? 'bg-zinc-50 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-800/40 opacity-80'
                            : isInProgress
                            ? 'bg-amber-500/5 border-amber-500/20 text-zinc-100'
                            : isRevision
                            ? 'bg-purple-500/5 border-purple-500/20 text-zinc-100'
                            : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                        }`}
                      >
                        <div
                          onClick={() => handleCycleTopicStatus(sub.id, topic.id, topic.status)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
                        >
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                              isDone ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-zinc-500'
                            }`}
                          >
                            {isDone && <Check size={11} strokeWidth={3} />}
                          </div>
                          <span
                            className={`text-xs font-semibold truncate ${
                              isDone ? 'line-through text-zinc-400' : 'text-zinc-800 dark:text-zinc-200'
                            }`}
                          >
                            {topic.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <button
                            type="button"
                            onClick={() => handleCycleTopicStatus(sub.id, topic.id, topic.status)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all hover:scale-105 ${
                              isDone ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              isInProgress ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              isRevision ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                              'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                            }`}
                            title="Click to cycle status"
                          >
                            {topic.status.replace('_', ' ')}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTopic(sub.id, topic.id)}
                            className="p-1 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete topic from MySQL"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Inline Add Topic to Subject Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddTopic(sub.id);
                }}
                className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80"
              >
                <input
                  type="text"
                  placeholder="+ Add new topic..."
                  value={newTopicTitles[sub.id] || ''}
                  onChange={(e) => setNewTopicTitles({ ...newTopicTitles, [sub.id]: e.target.value })}
                  className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
                <select
                  value={newTopicStatuses[sub.id] || 'NOT_STARTED'}
                  onChange={(e) => setNewTopicStatuses({ ...newTopicStatuses, [sub.id]: e.target.value })}
                  className="px-2 py-1.5 text-[11px] font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 focus:outline-none"
                >
                  <option value="NOT_STARTED">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shrink-0 active:scale-95"
                >
                  Add Topic
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Subject Modal */}
      {isAddSubjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <BookOpen className="text-indigo-400" size={18} />
                <h3 className="text-base font-bold">Add New Subject</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSubjectOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubject} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  value={newSubName}
                  onChange={(e) => setNewSubName(e.target.value)}
                  placeholder="e.g. Compiler Design, Theory of Computation"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Subject Code</label>
                <input
                  type="text"
                  value={newSubCode}
                  onChange={(e) => setNewSubCode(e.target.value)}
                  placeholder="e.g. CS401"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Choose Icon</label>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { name: 'BookOpen', icon: BookOpen },
                    { name: 'Cpu', icon: Cpu },
                    { name: 'Layers', icon: Layers },
                    { name: 'Database', icon: Database },
                    { name: 'Wifi', icon: Wifi },
                    { name: 'Terminal', icon: Terminal },
                    { name: 'Code2', icon: Code2 },
                    { name: 'Sparkles', icon: Sparkles }
                  ].map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setNewSubIcon(item.name)}
                      className={`p-2 rounded-xl border transition-all ${
                        newSubIcon === item.name
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <item.icon size={16} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Description / Goals (Optional)</label>
                <textarea
                  value={newSubDesc}
                  onChange={(e) => setNewSubDesc(e.target.value)}
                  placeholder="Semester goals, syllabus references, exam date..."
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddSubjectOpen(false)}
                  className="flex-1 py-2 px-4 rounded-xl border border-zinc-800 hover:bg-zinc-800 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={subjectSubmitting}
                  className="flex-1 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 disabled:opacity-50"
                >
                  {subjectSubmitting ? 'Creating...' : 'Create Subject in MySQL'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Study Session Modal */}
      {isStudyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Clock className="text-emerald-400" size={18} />
                <h3 className="text-base font-bold">Log College Study Session</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsStudyOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleLogStudy} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Study Notes / Topics Revised</label>
                <textarea
                  placeholder="Formulas, hardware concepts, assignment progress..."
                  value={studyNotes}
                  onChange={(e) => setStudyNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsStudyOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-zinc-800 text-zinc-400 hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20"
                >
                  Save to MySQL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};