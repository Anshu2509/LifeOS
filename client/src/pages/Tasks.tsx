import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  CheckCircle2,
  Plus,
  Trash2,
  Filter,
  Check,
  Clock,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { getLocalDateString } from '../utils/date';

export const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState(getLocalDateString());

  const fetchTasks = async () => {
    try {
      const res = await api.get<{ success: boolean; tasks: any[] }>('/tasks');
      setTasks(res.tasks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleToggleTask = async (taskId: string) => {
    try {
      const res = await api.patch<any>(`/tasks/${taskId}/toggle`);
      setTasks(tasks.map(t => t.id === taskId ? res.task : t));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    try {
      const res = await api.patch<any>(`/tasks/subtasks/${subtaskId}/toggle`);
      setTasks(tasks.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            subtasks: t.subtasks.map((s: any) => s.id === subtaskId ? res.subtask : s)
          };
        }
        return t;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (taskId: string) => {
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<any>('/tasks', { title, priority, dueDate });
      setTasks([res.task, ...tasks]);
      setIsAddOpen(false);
      setTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'PENDING') return t.status !== 'COMPLETED';
    if (filter === 'COMPLETED') return t.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Task Management
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Organize assignments, coding milestones, and college deliverables with subtask checklists.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl text-xs font-semibold">
            {(['ALL', 'PENDING', 'COMPLETED'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg transition-all ${filter === f ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-bold' : 'text-zinc-400'}`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
          >
            <Plus size={15} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className={`p-5 rounded-3xl border transition-all ${
              task.status === 'COMPLETED'
                ? 'bg-white dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800/60 opacity-80'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  onClick={() => handleToggleTask(task.id)}
                  className={`w-6 h-6 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                    task.status === 'COMPLETED'
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-zinc-400 hover:border-emerald-500'
                  }`}
                >
                  {task.status === 'COMPLETED' && <Check size={14} strokeWidth={3} />}
                </button>

                <div>
                  <h3 className={`text-sm font-bold ${task.status === 'COMPLETED' ? 'line-through text-zinc-400' : 'text-zinc-900 dark:text-white'}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-xs text-zinc-500 mt-1">{task.description}</p>
                  )}
                  {task.dueDate && (
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-2 font-mono">
                      <Calendar size={12} />
                      <span>Due: {task.dueDate}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  task.priority === 'URGENT' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                  task.priority === 'HIGH' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  'bg-zinc-800 text-zinc-400'
                }`}>
                  {task.priority}
                </span>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="p-1 rounded text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Subtasks */}
            {task.subtasks && task.subtasks.length > 0 && (
              <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-1.5">
                {task.subtasks.map((st: any) => (
                  <div
                    key={st.id}
                    onClick={() => handleToggleSubtask(task.id, st.id)}
                    className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer hover:text-emerald-400 transition-colors"
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                      st.isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-zinc-500'
                    }`}>
                      {st.isCompleted && <Check size={10} strokeWidth={3} />}
                    </div>
                    <span className={st.isCompleted ? 'line-through text-zinc-400' : ''}>{st.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Task Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-white mb-4">Create New Task</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete Dynamic Programming Lab"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};