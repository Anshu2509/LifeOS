import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { PlatformLinksBar } from '../components/common/PlatformLinksBar';
import { getLocalDateString } from '../utils/date';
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
  Edit2,
  CheckCircle2,
  BookOpen,
  Coffee,
  Code2,
  Moon,
  SunMedium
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
    id: 'btech_night_owl',
    name: 'B.Tech Night Owl (12:00 AM Day-Start)',
    badge: '12:00 AM Start 🌙',
    icon: Moon,
    desc: 'Starts sharp at 12:00 AM midnight. Midnight LeetCode & Dev, sleep till morning, 9:30 AM - 1:00 PM college, 1:00 - 2:00 PM lunch, and evening sprints.',
    steps: [
      { title: 'Midnight LeetCode & DSA Problem Solving', start: '12:00 AM', end: '02:00 AM', duration: 120, priority: 'URGENT' },
      { title: 'Full-Stack Project Dev Sprint', start: '02:00 AM', end: '03:30 AM', duration: 90, priority: 'HIGH' },
      { title: 'Deep Sleep & Recovery', start: '03:30 AM', end: '08:45 AM', duration: 315, priority: 'HIGH' },
      { title: 'Morning Refreshment & Quick Breakfast', start: '08:45 AM', end: '09:20 AM', duration: 35, priority: 'MEDIUM' },
      { title: 'College Classes & Academic Lectures', start: '09:30 AM', end: '01:00 PM', duration: 210, priority: 'HIGH' },
      { title: 'Lunch Break & Campus Rest', start: '01:00 PM', end: '02:00 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'College Labs / Practicals / Library Study', start: '02:00 PM', end: '04:00 PM', duration: 120, priority: 'MEDIUM' },
      { title: 'Evening LeetCode POTD & Problem Revision', start: '04:30 PM', end: '06:00 PM', duration: 90, priority: 'URGENT' },
      { title: 'Evening Workout / Gym / Walk', start: '06:00 PM', end: '07:15 PM', duration: 75, priority: 'MEDIUM' },
      { title: 'Dev Project Coding & Tech Exploration', start: '07:30 PM', end: '10:00 PM', duration: 150, priority: 'HIGH' },
      { title: 'Dinner & Relaxation', start: '10:00 PM', end: '11:00 PM', duration: 60, priority: 'LOW' },
      { title: 'Day Review & Midnight Sprint Prep', start: '11:00 PM', end: '12:00 AM', duration: 60, priority: 'MEDIUM' }
    ]
  },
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
      { title: 'College Classes & Academic Lectures', start: '09:30 AM', end: '01:00 PM', duration: 210, priority: 'HIGH' },
      { title: 'Lunch & Relaxation Break', start: '01:00 PM', end: '02:00 PM', duration: 60, priority: 'MEDIUM' },
      { title: 'Lab / Self Study & Revision', start: '02:00 PM', end: '03:30 PM', duration: 90, priority: 'HIGH' },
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

// Helper to convert time like "09:30 AM" or "1:00 PM" into minutes from midnight for sorting
function parseTimeToMinutes(t: string): number {
  if (!t) return 0;
  const match = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 0;
  let h = parseInt(match[1]);
  const m = parseInt(match[2]);
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

// Calculate duration in minutes between start and end time
function calculateDuration(start: string, end: string): number {
  const s = parseTimeToMinutes(start);
  const e = parseTimeToMinutes(end);
  let diff = e - s;
  if (diff < 0) diff += 24 * 60; // wraps across midnight
  return diff > 0 ? diff : 30;
}

export const Routine: React.FC = () => {
  const [routines, setRoutines] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedRoutine, setSelectedRoutine] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New routine modal
  const [isAddRoutineOpen, setIsAddRoutineOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('btech_night_owl');
  const [routineName, setRoutineName] = useState('B.Tech Night Owl (12:00 AM Day-Start)');
  const [routineDesc, setRoutineDesc] = useState(
    'Starts sharp at 12:00 AM midnight. Midnight LeetCode & Dev, sleep till morning, 9:30 AM - 1:00 PM college, 1:00 - 2:00 PM lunch, and evening sprints.'
  );
  const [isDefaultRoutine, setIsDefaultRoutine] = useState(false);
  const [creatingRoutine, setCreatingRoutine] = useState(false);

  const openAddRoutineModal = () => {
    const nightOwlPreset = ROUTINE_PRESETS.find(p => p.id === 'btech_night_owl');
    setSelectedTemplate('btech_night_owl');
    setRoutineName(nightOwlPreset ? nightOwlPreset.name : 'B.Tech Night Owl (12:00 AM Day-Start)');
    setRoutineDesc(nightOwlPreset ? nightOwlPreset.desc : '');
    setIsDefaultRoutine(routines.length === 0);
    setIsAddRoutineOpen(true);
  };

  // Edit routine title modal
  const [isEditRoutineOpen, setIsEditRoutineOpen] = useState(false);
  const [editRoutineName, setEditRoutineName] = useState('');
  const [editRoutineDesc, setEditRoutineDesc] = useState('');

  // Step modal (handles BOTH Add and Edit)
  const [isStepModalOpen, setIsStepModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemStart, setItemStart] = useState('09:30 AM');
  const [itemEnd, setItemEnd] = useState('01:00 PM');
  const [itemDuration, setItemDuration] = useState('210');
  const [itemPriority, setItemPriority] = useState('HIGH');

  // Action feedback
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

      createdItems.sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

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
      setSelectedTemplate('btech_night_owl');
      showToast(`Created routine "${newRoutine.name}" successfully!`);
    } catch (err: any) {
      console.error('Failed to create routine', err);
      alert(err.message || 'Failed to create routine');
    } finally {
      setCreatingRoutine(false);
    }
  };

  const handleUpdateRoutineDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoutine || !editRoutineName.trim()) return;
    try {
      const res = await api.put<any>(`/routines/${selectedRoutine.id}`, {
        name: editRoutineName.trim(),
        description: editRoutineDesc.trim()
      });
      const updated = {
        ...selectedRoutine,
        name: res.routine?.name || editRoutineName.trim(),
        description: res.routine?.description || editRoutineDesc.trim()
      };
      setSelectedRoutine(updated);
      setRoutines(routines.map(r => r.id === selectedRoutine.id ? updated : r));
      setIsEditRoutineOpen(false);
      showToast('Routine details updated!');
    } catch (err: any) {
      console.error(err);
      alert('Failed to update routine details');
    }
  };

  // Open modal for Adding a new step
  const openAddStepModal = () => {
    setEditingItem(null);
    setItemTitle('');
    setItemCategory('');
    setItemStart('09:30 AM');
    setItemEnd('01:00 PM');
    setItemDuration('210');
    setItemPriority('HIGH');
    setIsStepModalOpen(true);
  };

  // Open modal for Editing an existing step
  const openEditStepModal = (item: any) => {
    setEditingItem(item);
    setItemTitle(item.title || '');
    setItemCategory(item.categoryId || '');
    setItemStart(item.startTime || '09:30 AM');
    setItemEnd(item.endTime || '01:00 PM');
    setItemDuration(item.defaultDuration ? String(item.defaultDuration) : '60');
    setItemPriority(item.priority || 'MEDIUM');
    setIsStepModalOpen(true);
  };

  // When start or end time changes, auto calculate duration
  const handleStartTimeChange = (val: string) => {
    setItemStart(val);
    const dur = calculateDuration(val, itemEnd);
    setItemDuration(String(dur));
  };

  const handleEndTimeChange = (val: string) => {
    setItemEnd(val);
    const dur = calculateDuration(itemStart, val);
    setItemDuration(String(dur));
  };

  // Quick Preset Click in Step Modal
  const applyStepPreset = (preset: { title: string; start: string; end: string; priority: string }) => {
    setItemTitle(preset.title);
    setItemStart(preset.start);
    setItemEnd(preset.end);
    setItemDuration(String(calculateDuration(preset.start, preset.end)));
    setItemPriority(preset.priority);
  };

  // Save Step (either Add or Edit)
  const handleSaveStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoutine || !itemTitle.trim()) return;

    try {
      if (editingItem) {
        // Edit existing step
        const res = await api.put<any>(`/routines/items/${editingItem.id}`, {
          title: itemTitle.trim(),
          categoryId: itemCategory || null,
          startTime: itemStart.trim(),
          endTime: itemEnd.trim(),
          defaultDuration: parseInt(itemDuration) || 30,
          priority: itemPriority
        });

        const updatedItems = (selectedRoutine.items || [])
          .map((it: any) =>
            it.id === editingItem.id ? { ...it, ...res.item, category: categories.find(c => c.id === itemCategory) || null } : it
          )
          .sort((a: any, b: any) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

        const updatedRoutine = { ...selectedRoutine, items: updatedItems };
        setSelectedRoutine(updatedRoutine);
        setRoutines(routines.map(r => r.id === selectedRoutine.id ? updatedRoutine : r));
        showToast(`Updated "${itemTitle}"!`);
      } else {
        // Add new step
        const res = await api.post<any>(`/routines/${selectedRoutine.id}/items`, {
          title: itemTitle.trim(),
          categoryId: itemCategory || null,
          startTime: itemStart.trim(),
          endTime: itemEnd.trim(),
          defaultDuration: parseInt(itemDuration) || 30,
          priority: itemPriority
        });

        const updatedItems = [...(selectedRoutine.items || []), res.item]
          .sort((a: any, b: any) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

        const updatedRoutine = {
          ...selectedRoutine,
          items: updatedItems
        };
        setSelectedRoutine(updatedRoutine);
        setRoutines(routines.map(r => r.id === selectedRoutine.id ? updatedRoutine : r));
        showToast(`Added "${itemTitle}"!`);
      }

      setIsStepModalOpen(false);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to save routine step');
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
      showToast('Step deleted');
    } catch (err) {
      console.error(err);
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
      const res = await api.post<any>(`/routines/${routineId}/apply-to-today`, {
        date: getLocalDateString()
      });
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

  // Sort routine steps chronologically by their start time
  const sortedItems = [...(selectedRoutine?.items || [])].sort((a, b) => {
    return parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime);
  });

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
            Design master daily routines (Classes, Lunch, LeetCode, Dev, Sleep) that automatically populate your Today timeline.
          </p>
        </div>

        <button
          onClick={openAddRoutineModal}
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
              onClick={openAddRoutineModal}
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
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate max-w-[190px]">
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
                onClick={openAddRoutineModal}
                className="p-8 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 hover:border-emerald-500/50 cursor-pointer transition-colors"
              >
                <Plus size={24} className="mx-auto text-zinc-400 mb-2" />
                <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No routines created yet</p>
                <p className="text-[11px] text-zinc-400 mt-1">Click here to create your first routine!</p>
              </div>
            )}
          </div>
        </div>

        {/* Selected Routine Details & Timeline (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {selectedRoutine ? (
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 space-y-6">
              {/* Header with Title, Edit Routine details & Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white">
                      {selectedRoutine.name}
                    </h2>
                    <button
                      onClick={() => {
                        setEditRoutineName(selectedRoutine.name || '');
                        setEditRoutineDesc(selectedRoutine.description || '');
                        setIsEditRoutineOpen(true);
                      }}
                      title="Edit routine name and description"
                      className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                    >
                      <Edit2 size={14} />
                    </button>
                    {selectedRoutine.isDefault ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                        ACTIVE DEFAULT
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">{selectedRoutine.description || 'Custom schedule'}</p>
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
                    onClick={openAddStepModal}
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

              {/* Items List (Chronologically Ordered with Edit & Delete on each) */}
              <div className="space-y-2">
                {sortedItems.length > 0 ? (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                    {sortedItems.map((item: any, idx: number) => (
                      <div
                        key={item.id}
                        className="py-3.5 flex items-center justify-between gap-4 group hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 px-3 rounded-2xl transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <span className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-[11px] font-bold text-zinc-500 flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="font-mono text-xs font-bold text-emerald-500 w-36 shrink-0">
                            {item.startTime} – {item.endTime}
                          </span>
                          <div className="min-w-0 flex-1">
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

                        {/* Action Buttons: Edit and Delete */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openEditStepModal(item)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all opacity-80 group-hover:opacity-100"
                            title="Edit this step"
                          >
                            <Edit2 size={13} />
                            <span className="hidden sm:inline">Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors opacity-80 group-hover:opacity-100"
                            title="Delete step"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-12 text-center rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800">
                    <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">No steps in this routine yet</p>
                    <p className="text-xs text-zinc-500 mt-1 mb-3">Add activities like College Classes, Lunch, LeetCode, Dev & Sleep.</p>
                    <button
                      onClick={openAddStepModal}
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
      {/* 🚀 STEP MODAL (ADD & EDIT WITH INSTANT DURATION CALCULATION) */}
      {/* ========================================================= */}
      {isStepModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsStepModalOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {editingItem ? <Edit2 size={18} /> : <Plus size={18} />}
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                {editingItem ? 'Edit Routine Step' : 'Add Routine Step'}
              </h3>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Set exact start & end times (e.g. 09:30 AM – 01:00 PM) for your routine.
            </p>

            {/* Quick 1-Click Common Presets for fast entry */}
            {!editingItem && (
              <div className="mb-5 space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Quick Presets (Click to Auto-Fill)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Midnight LeetCode & DSA Problem Solving', start: '12:00 AM', end: '02:00 AM', priority: 'URGENT' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🌙 Midnight LeetCode (12:00 AM – 02:00 AM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Full-Stack Project Dev Sprint', start: '02:00 AM', end: '03:30 AM', priority: 'HIGH' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🚀 Midnight Dev (02:00 AM – 03:30 AM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Deep Sleep & Recovery', start: '03:30 AM', end: '08:45 AM', priority: 'HIGH' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    😴 Sleep & Rest (03:30 AM – 08:45 AM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'College Classes & Academic Lectures', start: '09:30 AM', end: '01:00 PM', priority: 'HIGH' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🎓 College Classes (09:30 AM – 01:00 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Lunch Break & Campus Rest', start: '01:00 PM', end: '02:00 PM', priority: 'MEDIUM' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🍱 Lunch Break (01:00 PM – 02:00 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'College Labs / Practicals / Library', start: '02:00 PM', end: '04:00 PM', priority: 'MEDIUM' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🔬 Labs & Practical (02:00 PM – 04:00 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Evening LeetCode POTD & Revision', start: '04:30 PM', end: '06:00 PM', priority: 'URGENT' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    💻 LeetCode POTD (04:30 PM – 06:00 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Evening Workout & Gym', start: '06:00 PM', end: '07:15 PM', priority: 'MEDIUM' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🏃 Workout (06:00 PM – 07:15 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Dev Project Coding & Tech Exploration', start: '07:30 PM', end: '10:00 PM', priority: 'HIGH' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🛠️ Dev Sprint (07:30 PM – 10:00 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Dinner & Relaxation', start: '10:00 PM', end: '11:00 PM', priority: 'LOW' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    🍽️ Dinner (10:00 PM – 11:00 PM)
                  </button>
                  <button
                    type="button"
                    onClick={() => applyStepPreset({ title: 'Day Review & Midnight Sprint Prep', start: '11:00 PM', end: '12:00 AM', priority: 'MEDIUM' })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-zinc-800 hover:bg-emerald-600/30 text-zinc-300 hover:text-emerald-300 border border-zinc-700 transition-colors"
                  >
                    📚 Midnight Prep (11:00 PM – 12:00 AM)
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveStep} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Step Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. College Classes, Lunch, LeetCode, Dev..."
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Start & End Time Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Start Time (12h format)</label>
                  <input
                    type="text"
                    required
                    placeholder="09:30 AM"
                    value={itemStart}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-emerald-400 focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 mt-1 block">e.g. 09:30 AM, 01:00 PM</span>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">End Time (12h format)</label>
                  <input
                    type="text"
                    required
                    placeholder="01:00 PM"
                    value={itemEnd}
                    onChange={(e) => handleEndTimeChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-emerald-400 focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 mt-1 block">e.g. 01:00 PM, 02:00 PM</span>
                </div>
              </div>

              {/* Duration & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Duration (Minutes, Auto-calculated)
                  </label>
                  <input
                    type="number"
                    value={itemDuration}
                    onChange={(e) => setItemDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Priority</label>
                  <select
                    value={itemPriority}
                    onChange={(e) => setItemPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Category</label>
                <select
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Default (General)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsStepModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Check size={14} />
                  <span>{editingItem ? 'Save Changes' : 'Add Step'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ✏️ EDIT ROUTINE NAME & DESCRIPTION MODAL */}
      {/* ========================================================= */}
      {isEditRoutineOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-6 relative">
            <button
              onClick={() => setIsEditRoutineOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>

            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">Edit Routine Details</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">Rename routine or change its summary.</p>

            <form onSubmit={handleUpdateRoutineDetails} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Routine Name</label>
                <input
                  type="text"
                  required
                  value={editRoutineName}
                  onChange={(e) => setEditRoutineName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editRoutineDesc}
                  onChange={(e) => setEditRoutineDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditRoutineOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400 hover:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20"
                >
                  Save Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🚀 NEW ROUTINE MODAL */}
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
                          <span className="text-xs font-bold text-zinc-900 dark:text-white leading-tight line-clamp-1">
                            {preset.name}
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
                  placeholder="e.g. My College & Coding Schedule"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. 09:30 AM to 01:00 PM college class, 1:00 PM lunch, evening LeetCode..."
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
    </div>
  );
};
