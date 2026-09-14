import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { PlatformLinksBar } from '../components/common/PlatformLinksBar';
import {
  Plus,
  Trash2,
  Check,
  X,
  Clock,
  Calendar,
  Sparkles,
  Star,
  PlayCircle,
  Laptop,
  GraduationCap,
  Flame,
  Layers,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface RoutinePreset {
  id: string;
  name: string;
  badge: string;
  icon: any;
  desc: string;
  steps: {
    title: string;
    start: string;
    end: string;
    duration: number;
    priority: string;
  }[];
}

const ROUTINE_PRESETS: RoutinePreset[] = [
  {
    id: 'blank',
    name: 'Custom Blank Routine',
    badge: 'Empty',
    icon: Layers,
    desc: 'Start with an empty routine and add your own custom steps.',
    steps: []
  },
  {
    id: 'weekend_dev',
    name: 'Weekend Coding & Dev Sprint',
    badge: 'Coding 6h',
    icon: Laptop,
    desc: 'High-focus dev schedule: LeetCode drills, full-stack building, workout & reflection.',
    steps: [
      { title: 'Morning Hydration & Goal Alignment', start: '08:00 AM', end: '08:30 AM', duration: 30, priority: 'HIGH' },
      { title: 'LeetCode Deep Work (Blind 75 / Top 150)', start: '08:30 AM', end: '11:00 AM', duration: 150, priority: 'URGENT' },
      { title: 'Healthy Brunch & Active Rest', start: '11:00 AM', end: '12:00 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'Full-Stack Project Development Sprint', start: '12:00 PM', end: '03:30 PM', duration: 210, priority: 'URGENT' },
      { title: 'Afternoon Workout & Gym Session', start: '04:00 PM', end: '05:30 PM', duration: 90, priority: 'HIGH' },
      { title: 'System Design & CS Fundamentals Reading', start: '06:00 PM', end: '07:30 PM', duration: 90, priority: 'MEDIUM' },
      { title: 'Dinner & Relaxation', start: '07:30 PM', end: '09:00 PM', duration: 90, priority: 'LOW' },
      { title: 'Night Code Review & Daily Reflection', start: '09:30 PM', end: '10:30 PM', duration: 60, priority: 'HIGH' }
    ]
  },
  {
    id: 'college_coding',
    name: 'College & Evening Coding Routine',
    badge: 'Balanced',
    icon: GraduationCap,
    desc: 'Balanced schedule: University lectures during the day, dedicated DSA & dev in the evening.',
    steps: [
      { title: 'Morning Wakeup & Quick Prep', start: '07:00 AM', end: '07:45 AM', duration: 45, priority: 'HIGH' },
      { title: 'College Classes & Academic Lectures', start: '08:30 AM', end: '02:00 PM', duration: 330, priority: 'HIGH' },
      { title: 'Post-College Lunch & Power Nap', start: '02:30 PM', end: '03:30 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'Daily LeetCode Problem of the Day (POTD)', start: '04:00 PM', end: '05:30 PM', duration: 90, priority: 'URGENT' },
      { title: 'Evening Walk & Exercise', start: '06:00 PM', end: '07:00 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'Web / App Development & Project Coding', start: '07:30 PM', end: '09:30 PM', duration: 120, priority: 'HIGH' },
      { title: 'Dinner & Relaxation', start: '09:30 PM', end: '10:30 PM', duration: 60, priority: 'LOW' },
      { title: 'Plan Tomorrow & Bedtime Wind-Down', start: '10:30 PM', end: '11:00 PM', duration: 30, priority: 'MEDIUM' }
    ]
  },
  {
    id: 'exam_sprint',
    name: 'Exam Mastery & Revision Sprint',
    badge: 'Exam Mode',
    icon: Flame,
    desc: 'Intense study blocks: syllabus coverage, formula revision, and past paper drills.',
    steps: [
      { title: 'Morning Theory & Core Subject 1', start: '07:30 AM', end: '10:30 AM', duration: 180, priority: 'URGENT' },
      { title: 'Break & Refreshment', start: '10:30 AM', end: '11:00 AM', duration: 30, priority: 'LOW' },
      { title: 'Subject 2 Problem Solving & Numericals', start: '11:00 AM', end: '01:30 PM', duration: 150, priority: 'URGENT' },
      { title: 'Lunch & Power Rest', start: '01:30 PM', end: '02:30 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'Past Year Questions & Mock Practice', start: '03:00 PM', end: '06:00 PM', duration: 180, priority: 'URGENT' },
      { title: 'Light Exercise & Fresh Air', start: '06:00 PM', end: '07:00 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'Flashcards, Weak Areas & Revision', start: '07:30 PM', end: '09:30 PM', duration: 120, priority: 'HIGH' },
      { title: 'Summary Notes & Sleep Preparation', start: '10:00 PM', end: '10:45 PM', duration: 45, priority: 'MEDIUM' }
    ]
  }
];

export const Routine: React.FC = () => {
  const [routines, setRoutines] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedRoutine, setSelectedRoutine] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New routine modal
  const [isAddRoutineOpen, setIsAddRoutineOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('blank');
  const [routineName, setRoutineName] = useState('');
  const [routineDesc, setRoutineDesc] = useState('');
  const [isDefaultRoutine, setIsDefaultRoutine] = useState(false);
  const [creatingRoutine, setCreatingRoutine] = useState(false);

  // New item modal
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemStart, setItemStart] = useState('07:00 AM');
  const [itemEnd, setItemEnd] = useState('07:30 AM');
  const [itemDuration, setItemDuration] = useState('30');
  const [itemPriority, setItemPriority] = useState('MEDIUM');

  // Action states
  const [applyLoading, setApplyLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchRoutines = async () => {
    try {
      const res = await api.get<{ success: boolean; routines: any[]; categories: any[] }>('/routines');
      setRoutines(res.routines || []);
      setCategories(res.categories || []);
      if (res.routines?.length > 0 && !selectedRoutine) {
        setSelectedRoutine(res.routines[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutines();
  }, []);

  const handleSelectTemplate = (preset: RoutinePreset) => {
    setSelectedTemplate(preset.id);
    if (preset.id !== 'blank') {
      setRoutineName(preset.name);
      setRoutineDesc(preset.desc);
    } else {
      setRoutineName('');
      setRoutineDesc('');
    }
  };

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineName.trim()) return;
    setCreatingRoutine(true);

    try {
      const res = await api.post<any>('/routines', {
        name: routineName.trim(),
        description: routineDesc.trim() || 'Master routine schedule',
        isDefault: isDefaultRoutine || routines.length === 0
      });

      const preset = ROUTINE_PRESETS.find(p => p.id === selectedTemplate);
      const createdItems: any[] = [];

      if (preset && preset.steps.length > 0) {
        for (const step of preset.steps) {
          try {
            const itemRes = await api.post<any>(`/routines/${res.routine.id}/items`, {
              title: step.title,
              startTime: step.start,
              endTime: step.end,
              defaultDuration: step.duration,
              priority: step.priority,
              categoryId: null
            });
            if (itemRes?.item) createdItems.push(itemRes.item);
          } catch (itemErr) {
            console.error('Failed to create preset step', itemErr);
          }
        }
      }

      const newRoutine = {
        ...res.routine,
        isDefault: isDefaultRoutine || routines.length === 0,
        items: createdItems
      };

      const updatedRoutines = (isDefaultRoutine || routines.length === 0)
        ? routines.map(r => ({ ...r, isDefault: false }))
        : routines;

      setRoutines([...updatedRoutines, newRoutine]);
      setSelectedRoutine(newRoutine);
      setIsAddRoutineOpen(false);
      setRoutineName('');
      setRoutineDesc('');
      setIsDefaultRoutine(false);
      setSelectedTemplate('blank');
      showToast(`Created routine "${newRoutine.name}" successfully!`);
    } catch (err: any) {
      console.error('Failed to create routine', err);
      alert(err.message || 'Failed to create routine');
    } finally {
      setCreatingRoutine(false);
    }
  };

  const handleSetDefault = async (routineId: string) => {
    try {
      await api.post(`/routines/${routineId}/default`, {});
      const updated = routines.map(r => ({
        ...r,
        isDefault: r.id === routineId
      }));
      setRoutines(updated);
      if (selectedRoutine?.id === routineId) {
        setSelectedRoutine({ ...selectedRoutine, isDefault: true });
      }
      showToast('Set as default daily routine!');
    } catch (err: any) {
      console.error(err);
      alert('Failed to set default routine');
    }
  };

  const handleApplyToToday = async (routineId: string) => {
    setApplyLoading(true);
    try {
      const res = await api.post<any>(`/routines/${routineId}/apply-to-today`, {});
      showToast(res.message || 'Applied to Today timeline!');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to apply routine to today');
    } finally {
      setApplyLoading(false);
    }
  };

  const handleDeleteRoutine = async (routineId: string) => {
    if (!confirm('Are you sure you want to delete this routine? This cannot be undone.')) return;
    try {
      await api.delete(`/routines/${routineId}`);
      const remaining = routines.filter(r => r.id !== routineId);
      setRoutines(remaining);
      if (selectedRoutine?.id === routineId) {
        setSelectedRoutine(remaining.length > 0 ? remaining[0] : null);
      }
      showToast('Routine deleted');
    } catch (err: any) {
      console.error(err);
      alert('Failed to delete routine');
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoutine) return;
    try {
      const res = await api.post<any>(`/routines/${selectedRoutine.id}/items`, {
        title: itemTitle,
        categoryId: itemCategory || null,
        startTime: itemStart,
        endTime: itemEnd,
        defaultDuration: parseInt(itemDuration) || 30,
        priority: itemPriority
      });
      const updatedRoutine = {
        ...selectedRoutine,
        items: [...(selectedRoutine.items || []), res.item]
      };
      setSelectedRoutine(updatedRoutine);
      setRoutines(routines.map(r => r.id === selectedRoutine.id ? updatedRoutine : r));
      setIsAddItemOpen(false);
      setItemTitle('');
      showToast('Added step to routine!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      await api.delete(`/routines/items/${itemId}`);
      const updatedRoutine = {
        ...selectedRoutine,
        items: selectedRoutine.items.filter((i: any) => i.id !== itemId)
      };
      setSelectedRoutine(updatedRoutine);
      setRoutines(routines.map(r => r.id === selectedRoutine.id ? updatedRoutine : r));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500 text-white font-medium text-xs shadow-xl animate-in slide-in-from-top-2 duration-200">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Routine Builder & Templates</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Design master daily routines (Morning, College, Coding, Dev, Night) that automatically populate your Today timeline.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedTemplate('blank');
            setRoutineName('');
            setRoutineDesc('');
            setIsDefaultRoutine(routines.length === 0);
            setIsAddRoutineOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
        >
          <Plus size={15} />
          <span>New Routine</span>
        </button>
      </div>

      {/* Connected Profiles Banner */}
      <PlatformLinksBar variant="banner" />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Routines List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Your Routines ({routines.length})</h3>
            <button
              onClick={() => setIsAddRoutineOpen(true)}
              className="text-[11px] font-bold text-emerald-500 hover:text-emerald-400 flex items-center gap-1"
            >
              <Plus size={12} /> Add
            </button>
          </div>

          <div className="space-y-2">
            {routines.map((routine) => (
              <div
                key={routine.id}
                onClick={() => setSelectedRoutine(routine)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  selectedRoutine?.id === routine.id
                    ? 'bg-emerald-500/10 border-emerald-500/30 ring-1 ring-emerald-500/20 shadow-sm'
                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate max-w-[200px]">
                    {routine.name}
                  </h4>
                  {routine.isDefault && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white shrink-0">
                      DEFAULT
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 mt-1 line-clamp-1">{routine.description || 'Master schedule'}</p>
                <div className="flex items-center gap-3 mt-3 text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-emerald-500" />
                    {routine.items?.length || 0} scheduled steps
                  </span>
                </div>
              </div>
            ))}

            {routines.length === 0 && !loading && (
              <div
                onClick={() => setIsAddRoutineOpen(true)}
                className="p-8 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer transition-colors"
              >
                <Plus size={24} className="mx-auto text-zinc-400 mb-2" />
                <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No routines created yet</p>
                <p className="text-[11px] text-zinc-400 mt-1">Click here to create your first routine!</p>
              </div>
            )}
          </div>
        </div>

        {/* Selected Routine Item Details (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {selectedRoutine ? (
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 space-y-6">
              {/* Routine Title and Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                      {selectedRoutine.name}
                    </h2>
                    {selectedRoutine.isDefault ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                        ACTIVE DEFAULT
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">{selectedRoutine.description || 'Custom routine'}</p>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  {/* Apply to Today button */}
                  <button
                    onClick={() => handleApplyToToday(selectedRoutine.id)}
                    disabled={applyLoading}
                    title="Populate your Today schedule with steps from this routine"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-semibold transition-all"
                  >
                    <PlayCircle size={14} />
                    <span>{applyLoading ? 'Applying...' : 'Apply to Today'}</span>
                  </button>

                  {/* Set as Default button */}
                  {!selectedRoutine.isDefault && (
                    <button
                      onClick={() => handleSetDefault(selectedRoutine.id)}
                      title="Make this your daily default routine"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600 text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition-all"
                    >
                      <Star size={13} className="text-amber-400" />
                      <span>Set Default</span>
                    </button>
                  )}

                  {/* Add Step button */}
                  <button
                    onClick={() => setIsAddItemOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Plus size={14} />
                    <span>Add Step</span>
                  </button>

                  {/* Delete routine button */}
                  {routines.length > 1 && (
                    <button
                      onClick={() => handleDeleteRoutine(selectedRoutine.id)}
                      title="Delete this entire routine"
                      className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {(selectedRoutine.items || []).length > 0 ? (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                    {(selectedRoutine.items || []).map((item: any, idx: number) => (
                      <div key={item.id} className="py-3.5 flex items-center justify-between gap-4 group hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 px-3 rounded-xl transition-colors">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-[11px] font-bold text-zinc-500 flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-mono text-xs font-bold text-emerald-500 w-28 shrink-0">
                            {item.startTime} – {item.endTime}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-zinc-500 flex items-center gap-2">
                              <span>{item.category?.name || 'General'}</span>
                              <span>•</span>
                              <span>{item.defaultDuration} mins</span>
                              <span>•</span>
                              <span className={`font-semibold uppercase text-[10px] ${
                                item.priority === 'URGENT' ? 'text-rose-400' :
                                item.priority === 'HIGH' ? 'text-amber-400' : 'text-zinc-400'
                              }`}>
                                {item.priority}
                              </span>
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete step"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                    <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">No steps in this routine yet</p>
                    <p className="text-xs text-zinc-500 mt-1 mb-3">Add daily activities like LeetCode, Classes, Dev & Sleep.</p>
                    <button
                      onClick={() => setIsAddItemOpen(true)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                    >
                      <Plus size={14} /> Add First Step
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800">
              <p className="text-sm text-zinc-500">Select or create a routine to manage steps.</p>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 🚀 NEW ROUTINE MODAL (FULLY FUNCTIONAL & BEAUTIFULLY STYLED) */}
      {/* ========================================================= */}
      {isAddRoutineOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddRoutineOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Sparkles size={18} />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Create New Routine</h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-5">
              Choose a starter blueprint or build a custom routine from scratch.
            </p>

            {/* Template Presets Picker */}
            <div className="mb-5 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
                Choose Template Preset
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROUTINE_PRESETS.map((preset) => {
                  const Icon = preset.icon;
                  const isSelected = selectedTemplate === preset.id;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => handleSelectTemplate(preset)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-950/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <Icon size={16} className={isSelected ? 'text-emerald-400' : 'text-zinc-400'} />
                          <span className="text-xs font-bold text-zinc-900 dark:text-white leading-tight">
                            {preset.name.split(' ')[0]}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {preset.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-snug line-clamp-2">{preset.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleCreateRoutine} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Routine Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekend Coding Sprint"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Dedicated schedule for deep LeetCode practice and full-stack project building"
                  value={routineDesc}
                  onChange={(e) => setRoutineDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Set Default Routine Checkbox */}
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDefaultRoutine}
                  onChange={(e) => setIsDefaultRoutine(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-zinc-700"
                />
                <div>
                  <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                    Set as my active default routine
                  </span>
                  <span className="text-[11px] text-zinc-500 block">
                    Automatically loads these activities onto your Today timeline every morning.
                  </span>
                </div>
              </label>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddRoutineOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingRoutine || !routineName.trim()}
                  className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all"
                >
                  {creatingRoutine ? (
                    <span>Creating...</span>
                  ) : (
                    <>
                      <Check size={14} />
                      <span>Create Routine</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ADD STEP MODAL */}
      {/* ========================================================= */}
      {isAddItemOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 relative">
            <button onClick={() => setIsAddItemOpen(false)} className="absolute top-4 right-4 text-zinc-400">
              <X size={18} />
            </button>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-4">Add Routine Step</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Step Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LeetCode & DSA Practice"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={itemStart}
                    onChange={(e) => setItemStart(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">End Time</label>
                  <input
                    type="text"
                    value={itemEnd}
                    onChange={(e) => setItemEnd(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Duration (Mins)</label>
                  <input
                    type="number"
                    value={itemDuration}
                    onChange={(e) => setItemDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Priority</label>
                  <select
                    value={itemPriority}
                    onChange={(e) => setItemPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Category</label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                >
                  <option value="">Default (General)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddItemOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Add Step
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
