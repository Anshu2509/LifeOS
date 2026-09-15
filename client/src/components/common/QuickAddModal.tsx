import React, { useState } from 'react';
import { api } from '../../api/client';
import { getLocalDateString } from '../../utils/date';
import {
  X,
  CalendarCheck2,
  ListTodo,
  Code2,
  Flame,
  Check
} from 'lucide-react';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState<'activity' | 'task' | 'leetcode' | 'habit'>('activity');
  const [loading, setLoading] = useState(false);

  // Activity form
  const [actTitle, setActTitle] = useState('');
  const [actStartTime, setActStartTime] = useState('09:00 AM');
  const [actEndTime, setActEndTime] = useState('10:00 AM');
  const [actDuration, setActDuration] = useState('60');

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState(getLocalDateString());

  // LeetCode form
  const [lcTitle, setLcTitle] = useState('');
  const [lcNum, setLcNum] = useState('');
  const [lcDiff, setLcDiff] = useState('MEDIUM');
  const [lcTopic, setLcTopic] = useState('Arrays');
  const [lcTime, setLcTime] = useState('25');

  // Habit form
  const [habitTitle, setHabitTitle] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (activeTab === 'activity') {
        await api.post('/today/activities', {
          title: actTitle,
          startTime: actStartTime,
          endTime: actEndTime,
          expectedDuration: parseInt(actDuration) || 60,
          scheduledDate: getLocalDateString()
        });
      } else if (activeTab === 'task') {
        await api.post('/tasks', {
          title: taskTitle,
          priority: taskPriority,
          dueDate: taskDueDate
        });
      } else if (activeTab === 'leetcode') {
        await api.post('/leetcode', {
          title: lcTitle,
          problemNumber: lcNum ? parseInt(lcNum) : null,
          difficulty: lcDiff,
          topic: lcTopic,
          timeSpentMinutes: parseInt(lcTime) || 20
        });
      } else if (activeTab === 'habit') {
        await api.post('/habits', {
          title: habitTitle,
          targetDaysPerWeek: 7
        });
      }

      onClose();
      if (onSuccess) onSuccess();
      window.location.reload(); // Quick refresh of active view state
    } catch (err) {
      console.error('Quick Add failed:', err);
      alert('Failed to save. Please check fields and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl p-6 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
        >
          <X size={18} />
        </button>

        <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-4">Quick Add to LifeOS</h3>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl mb-5 text-xs font-medium">
          <button
            onClick={() => setActiveTab('activity')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all ${activeTab === 'activity' ? 'bg-white dark:bg-zinc-900 text-emerald-500 font-bold shadow-sm' : 'text-zinc-500'}`}
          >
            <CalendarCheck2 size={14} />
            <span>Activity</span>
          </button>
          <button
            onClick={() => setActiveTab('task')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all ${activeTab === 'task' ? 'bg-white dark:bg-zinc-900 text-blue-500 font-bold shadow-sm' : 'text-zinc-500'}`}
          >
            <ListTodo size={14} />
            <span>Task</span>
          </button>
          <button
            onClick={() => setActiveTab('leetcode')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all ${activeTab === 'leetcode' ? 'bg-white dark:bg-zinc-900 text-amber-500 font-bold shadow-sm' : 'text-zinc-500'}`}
          >
            <Code2 size={14} />
            <span>LeetCode</span>
          </button>
          <button
            onClick={() => setActiveTab('habit')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg transition-all ${activeTab === 'habit' ? 'bg-white dark:bg-zinc-900 text-rose-500 font-bold shadow-sm' : 'text-zinc-500'}`}
          >
            <Flame size={14} />
            <span>Habit</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Activity Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating Systems Revision"
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={actStartTime}
                    onChange={(e) => setActStartTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">End Time</label>
                  <input
                    type="text"
                    value={actEndTime}
                    onChange={(e) => setActEndTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    value={actDuration}
                    onChange={(e) => setActDuration(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Task Tab */}
          {activeTab === 'task' && (
            <>
              <div>
                <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Finish College Network Lab Report"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* LeetCode Tab */}
          {activeTab === 'leetcode' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Problem Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lowest Common Ancestor"
                    value={lcTitle}
                    onChange={(e) => setLcTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Problem #</label>
                  <input
                    type="number"
                    placeholder="236"
                    value={lcNum}
                    onChange={(e) => setLcNum(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Difficulty</label>
                  <select
                    value={lcDiff}
                    onChange={(e) => setLcDiff(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Topic</label>
                  <input
                    type="text"
                    value={lcTopic}
                    onChange={(e) => setLcTopic(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Time (min)</label>
                  <input
                    type="number"
                    value={lcTime}
                    onChange={(e) => setLcTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* Habit Tab */}
          {activeTab === 'habit' && (
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">Habit Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Read 20 Pages Before Bed"
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          )}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 flex items-center gap-1.5"
            >
              <Check size={14} />
              <span>{loading ? 'Saving...' : 'Save to MySQL'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};