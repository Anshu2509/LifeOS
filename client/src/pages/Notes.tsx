import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  StickyNote,
  Plus,
  Trash2,
  Pin,
  Tag,
  Search,
  BookOpen
} from 'lucide-react';

export const Notes: React.FC = () => {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');

  const fetchNotes = async () => {
    try {
      const res = await api.get<{ success: boolean; notes: any[] }>('/notes');
      setNotes(res.notes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<any>('/notes', { title, content, tags, isPinned: false });
      setNotes([res.note, ...notes]);
      setIsAddOpen(false);
      setTitle('');
      setContent('');
      setTags('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePin = async (note: any) => {
    try {
      const res = await api.put<any>(`/notes/${note.id}`, {
        title: note.title,
        content: note.content,
        isPinned: !note.isPinned
      });
      setNotes(notes.map(n => n.id === note.id ? res.note : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/notes/${id}`);
      setNotes(notes.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase()) ||
    (n.tags && n.tags.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Knowledge & Study Notes</span>
            <StickyNote className="text-teal-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Quick notes, revision cheatsheets, aptitude formulas, and interview key points saved in MySQL.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search notes or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
            />
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20"
          >
            <Plus size={15} />
            <span>New Note</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((note) => (
          <div
            key={note.id}
            className={`p-6 rounded-3xl border transition-all space-y-3 ${
              note.isPinned
                ? 'bg-white dark:bg-zinc-900 border-teal-500/30 ring-1 ring-teal-500/20 shadow-md'
                : 'bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                {note.isPinned && <Pin size={14} className="text-teal-400 fill-teal-400" />}
                <span>{note.title}</span>
              </h3>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleTogglePin(note)}
                  className={`p-1.5 rounded-lg transition-colors ${note.isPinned ? 'text-teal-400 bg-teal-500/10' : 'text-zinc-400 hover:text-white'}`}
                  title={note.isPinned ? "Unpin note" : "Pin note"}
                >
                  <Pin size={14} />
                </button>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 whitespace-pre-line leading-relaxed">
              {note.content}
            </p>

            {note.tags && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {note.tags.split(',').map((t: string, i: number) => (
                  <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-400">
                    #{t.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-base font-bold text-white mb-4">Create Note</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating Systems CPU Scheduling Formulas"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Content</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Write formulas, definitions, key takeaways..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  placeholder="OS, College, Revision"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-800 bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-xs font-semibold rounded-xl text-zinc-400">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white">
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};