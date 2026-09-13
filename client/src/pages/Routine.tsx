import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import { PlatformLinksBar } from '../components/common/PlatformLinksBar';
import {
  ListTodo,
  Plus,
  Trash2,
  Check,
  X,
  Clock,
  Calendar,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ArrowRight
} from 'lucide-react';

export const Routine: React.FC = () => {
  const [routines, setRoutines] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedRoutine, setSelectedRoutine] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // New routine modal
  const [isAddRoutineOpen, setIsAddRoutineOpen] = useState(false);
  const [routineName, setRoutineName] = useState('');
  const [routineDesc, setRoutineDesc] = useState('');

  // New item modal
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemStart, setItemStart] = useState('07:00 AM');
  const [itemEnd, setItemEnd] = useState('07:30 AM');
  const [itemDuration, setItemDuration] = useState('30');
  const [itemPriority, setItemPriority] = useState('MEDIUM');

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

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<any>('/routines', {
        name: routineName,
        description: routineDesc,
        isDefault: routines.length === 0
      });
      setRoutines([...routines, res.routine]);
      setSelectedRoutine(res.routine);
      setIsAddRoutineOpen(false);
      setRoutineName('');
      setRoutineDesc('');
    } catch (err) {
      console.error(err);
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
          onClick={() => setIsAddRoutineOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
        >
          <Plus size={15} />
          <span>New Routine</span>
        </button>
      </div>

      {/* Connected Profiles Banner */}
      <PlatformLinksBar variant="banner" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Routines List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 px-1">Your Routines</h3>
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
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{routine.name}</h4>
                  {routine.isDefault && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                      DEFAULT
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 mt-1 line-clamp-1">{routine.description || 'Master schedule'}</p>
                <div className="flex items-center gap-3 mt-3 text-[11px] text-zinc-400">
                  <span>{routine.items?.length || 0} scheduled activities</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Routine Item Details (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {selectedRoutine ? (
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{selectedRoutine.name}</h2>
                  <p className="text-xs text-zinc-500">{selectedRoutine.description}</p>
                </div>
                <button
                  onClick={() => setIsAddItemOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm"
                >
                  <Plus size={14} />
                  <span>Add Step</span>
                </button>
              </div>

              {/* Items List */}
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {(selectedRoutine.items || []).map((item: any) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-4 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-bold text-emerald-500 w-28 shrink-0">
                        {item.startTime} – {item.endTime}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.category?.name || 'General'} • {item.defaultDuration} mins
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800">
              <p className="text-sm text-zinc-500">Select or create a routine to manage steps.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Step Modal */}
      {isAddItemOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 relative">
            <button onClick={() => setIsAddItemOpen(false)} className="absolute top-4 right-4 text-zinc-400">
              <X size={18} />
            </button>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-4">Add Routine Step</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Step Name</label>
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