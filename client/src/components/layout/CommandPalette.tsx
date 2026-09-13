import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import {
  Search,
  CheckCircle2,
  ListTodo,
  Flame,
  Code2,
  BookOpen,
  StickyNote,
  X,
  ArrowRight
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>({ activities: [], tasks: [], habits: [], subjects: [], notes: [], leetcode: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults({ activities: [], tasks: [], habits: [], subjects: [], notes: [], leetcode: [] });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        isOpen ? onClose() : {};
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ activities: [], tasks: [], habits: [], subjects: [], notes: [], leetcode: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get<{ success: boolean; results: any }>(`/search?q=${encodeURIComponent(query)}`);
        setResults(res.results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const navigateTo = (path: string) => {
    onClose();
    navigate(path);
  };

  const hasAnyResults = results.activities?.length > 0 ||
                        results.tasks?.length > 0 ||
                        results.habits?.length > 0 ||
                        results.subjects?.length > 0 ||
                        results.notes?.length > 0 ||
                        results.leetcode?.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
          <Search size={18} className="text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search activities, tasks, habits, LeetCode, subjects, notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 rounded text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
              <X size={16} />
            </button>
          )}
          <kbd className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-mono text-zinc-400">ESC</kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {loading && (
            <p className="py-6 text-center text-xs text-zinc-500">Searching LifeOS database...</p>
          )}

          {!loading && !query && (
            <div className="py-6 px-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Quick Navigation</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { name: "Today's Schedule", path: '/today', icon: CheckCircle2 },
                  { name: 'Routine Builder', path: '/routine', icon: ListTodo },
                  { name: 'Habit Heatmap', path: '/habits', icon: Flame },
                  { name: 'LeetCode Tracker', path: '/leetcode', icon: Code2 },
                  { name: 'Computer Subjects', path: '/subjects', icon: BookOpen },
                  { name: 'Daily Reports', path: '/reports', icon: StickyNote },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => navigateTo(item.path)}
                    className="flex items-center gap-2 p-2 rounded-xl text-xs text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-left"
                  >
                    <item.icon size={15} className="text-emerald-500" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && query && !hasAnyResults && (
            <p className="py-8 text-center text-xs text-zinc-500">No matching records found for "{query}"</p>
          )}

          {/* Activities */}
          {results.activities?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1">Activities</p>
              {results.activities.map((a: any) => (
                <div
                  key={a.id}
                  onClick={() => navigateTo('/today')}
                  className="flex items-center justify-between p-2 rounded-xl text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    <span className="font-medium text-zinc-900 dark:text-white">{a.title}</span>
                    <span className="text-[10px] text-zinc-400">({a.startTime})</span>
                  </div>
                  <ArrowRight size={14} className="text-zinc-400" />
                </div>
              ))}
            </div>
          )}

          {/* Tasks */}
          {results.tasks?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1">Tasks</p>
              {results.tasks.map((t: any) => (
                <div
                  key={t.id}
                  onClick={() => navigateTo('/tasks')}
                  className="flex items-center justify-between p-2 rounded-xl text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <ListTodo size={14} className="text-blue-500" />
                    <span className="font-medium text-zinc-900 dark:text-white">{t.title}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">{t.priority}</span>
                  </div>
                  <ArrowRight size={14} className="text-zinc-400" />
                </div>
              ))}
            </div>
          )}

          {/* LeetCode */}
          {results.leetcode?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1">LeetCode</p>
              {results.leetcode.map((lc: any) => (
                <div
                  key={lc.id}
                  onClick={() => navigateTo('/leetcode')}
                  className="flex items-center justify-between p-2 rounded-xl text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Code2 size={14} className="text-amber-500" />
                    <span className="font-medium text-zinc-900 dark:text-white">{lc.title}</span>
                    <span className={`text-[10px] font-semibold ${lc.difficulty === 'EASY' ? 'text-emerald-400' : lc.difficulty === 'MEDIUM' ? 'text-amber-400' : 'text-rose-400'}`}>
                      {lc.difficulty}
                    </span>
                  </div>
                  <ArrowRight size={14} className="text-zinc-400" />
                </div>
              ))}
            </div>
          )}

          {/* Subjects */}
          {results.subjects?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1">Subjects</p>
              {results.subjects.map((s: any) => (
                <div
                  key={s.id}
                  onClick={() => navigateTo('/subjects')}
                  className="flex items-center justify-between p-2 rounded-xl text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen size={14} className="text-indigo-500" />
                    <span className="font-medium text-zinc-900 dark:text-white">{s.name}</span>
                    <span className="text-[10px] text-zinc-400">{s.progressPercentage}% complete</span>
                  </div>
                  <ArrowRight size={14} className="text-zinc-400" />
                </div>
              ))}
            </div>
          )}

          {/* Notes */}
          {results.notes?.length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-2 mb-1">Notes</p>
              {results.notes.map((n: any) => (
                <div
                  key={n.id}
                  onClick={() => navigateTo('/notes')}
                  className="flex items-center justify-between p-2 rounded-xl text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <StickyNote size={14} className="text-teal-500" />
                    <span className="font-medium text-zinc-900 dark:text-white">{n.title}</span>
                  </div>
                  <ArrowRight size={14} className="text-zinc-400" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};