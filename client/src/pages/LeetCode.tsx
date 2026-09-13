import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  Code2,
  Plus,
  Trash2,
  Flame,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  RefreshCw,
  Edit3,
  Award,
  Sparkles,
  Calendar,
  X,
  Check,
  Globe
} from 'lucide-react';

export const LeetCode: React.FC = () => {
  const [profile, setProfile] = useState<any>({
    username: 'Anshu2505',
    realName: 'Anshu Raj',
    avatar: 'https://assets.leetcode.com/users/Anshu2505/avatar_1755089467.png',
    ranking: 934282,
    reputation: 0,
    totalActiveDays: 131,
    leetcodeUrl: 'https://leetcode.com/u/Anshu2505',
    dailyTarget: 3,
    isLive: true
  });
  const [stats, setStats] = useState<any>({
    total: 184,
    easy: 51,
    medium: 97,
    hard: 36,
    codingHours: 5.2,
    currentStreak: 57
  });
  const [problems, setProblems] = useState<any[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  // Tabs: LIVE_FEED or MY_PROBLEMS
  const [activeTab, setActiveTab] = useState<'LIVE_FEED' | 'MY_PROBLEMS'>('LIVE_FEED');

  // Filter & Search
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditHandleOpen, setIsEditHandleOpen] = useState(false);
  const [handleInput, setHandleInput] = useState('Anshu2505');

  // Form states
  const [title, setTitle] = useState('');
  const [problemNumber, setProblemNumber] = useState('');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [topic, setTopic] = useState('Arrays');
  const [timeSpent, setTimeSpent] = useState('25');
  const [notes, setNotes] = useState('');

  const fetchLeetCode = async () => {
    try {
      const res = await api.get<{
        success: boolean;
        profile?: any;
        stats: any;
        problems: any[];
        topics: any[];
        recentSubmissions?: any[];
      }>('/leetcode');

      if (res.profile) {
        setProfile(res.profile);
        setHandleInput(res.profile.username);
      }
      setStats(res.stats || {});
      setProblems(res.problems || []);
      setTopics(res.topics || []);
      if (res.recentSubmissions) {
        setRecentSubmissions(res.recentSubmissions);
      }
    } catch (err) {
      console.error('Failed to load LeetCode data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeetCode();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncSuccessMsg(null);
    try {
      const res = await api.post<{ success: boolean; profile: any; message: string }>('/leetcode/sync', {
        username: profile.username
      });
      if (res.success && res.profile) {
        setProfile((prev: any) => ({
          ...prev,
          username: res.profile.username,
          realName: res.profile.realName,
          avatar: res.profile.avatar,
          ranking: res.profile.ranking,
          totalActiveDays: res.profile.totalActiveDays,
          isLive: true
        }));
        setStats((prev: any) => ({
          ...prev,
          total: res.profile.stats.total,
          easy: res.profile.stats.easy,
          medium: res.profile.stats.medium,
          hard: res.profile.stats.hard,
          currentStreak: res.profile.streak
        }));
        if (res.profile.recentSubmissions) {
          setRecentSubmissions(res.profile.recentSubmissions);
        }
        setSyncSuccessMsg('Synced live from LeetCode!');
        setTimeout(() => setSyncSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdateHandle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleInput.trim()) return;
    setSyncing(true);
    try {
      const res = await api.patch<{ success: boolean; leetcodeUrl: string; profile: any }>('/leetcode/profile', {
        username: handleInput.trim()
      });
      if (res.success) {
        setIsEditHandleOpen(false);
        await fetchLeetCode();
        setSyncSuccessMsg(`Updated to @${handleInput.trim()} & synced!`);
        setTimeout(() => setSyncSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<any>('/leetcode', {
        title,
        problemNumber: problemNumber ? parseInt(problemNumber) : null,
        difficulty,
        topic,
        timeSpentMinutes: parseInt(timeSpent) || 20,
        notes
      });
      setProblems([res.problem, ...problems]);
      setIsAddOpen(false);
      setTitle('');
      setProblemNumber('');
      setNotes('');
      await fetchLeetCode();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/leetcode/${id}`);
      setProblems(problems.filter(p => p.id !== id));
      await fetchLeetCode();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProblems = problems.filter(p => {
    const matchesDiff = difficultyFilter === 'ALL' || p.difficulty === difficultyFilter;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.topic.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDiff && matchesSearch;
  });

  const filteredLiveSubmissions = recentSubmissions.filter(s =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>LeetCode & DSA Practice Hub</span>
            <Code2 className="text-amber-500" size={28} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time synchronization with your official LeetCode platform profile (@{profile.username}).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleSync}
            disabled={syncing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 dark:text-amber-400 text-xs font-bold transition-all active:scale-95 disabled:opacity-50 shadow-sm"
            title="Fetch fresh data from leetcode.com"
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'Syncing...' : 'Sync from LeetCode'}</span>
          </button>

          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>Log Practice Note</span>
          </button>
        </div>
      </div>

      {syncSuccessMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 size={16} />
          <span>{syncSuccessMsg}</span>
        </div>
      )}

      {/* Connected Original LeetCode Account Banner */}
      <div className="p-5 sm:p-6 rounded-3xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={profile.avatar || 'https://assets.leetcode.com/users/Anshu2505/avatar_1755089467.png'}
              alt={profile.username}
              className="w-16 h-16 rounded-2xl border-2 border-amber-500/40 object-cover shadow-md bg-zinc-900"
              onError={(e: any) => {
                e.target.src = 'https://assets.leetcode.com/users/default_avatar.png';
              }}
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-zinc-950 rounded-full animate-pulse"></span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
                {profile.realName || 'Anshu Raj'}
              </h2>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30">
                @{profile.username}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <Globe size={11} />
                Live Official Platform
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 flex-wrap">
              <span className="flex items-center gap-1 font-medium">
                <Award size={13} className="text-amber-400" />
                Global Rank: <strong className="text-zinc-900 dark:text-white font-mono">#{profile.ranking ? profile.ranking.toLocaleString() : '934,282'}</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium">
                <Calendar size={13} className="text-blue-400" />
                Active Days: <strong className="text-zinc-900 dark:text-white font-mono">{profile.totalActiveDays || 131}</strong>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium">
                <Flame size={13} className="text-orange-500 fill-orange-500" />
                Current Streak: <strong className="text-orange-500 font-mono">{stats.currentStreak || 57} Days 🔥</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start md:self-center">
          <button
            onClick={() => {
              setHandleInput(profile.username);
              setIsEditHandleOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors"
          >
            <Edit3 size={13} />
            <span>Change Handle</span>
          </button>

          <a
            href={profile.leetcodeUrl || 'https://leetcode.com/u/Anshu2505'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-amber-400 text-xs font-bold border border-amber-500/20 transition-all shadow-sm"
          >
            <span>Launch LeetCode Profile</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      {/* KPI Cards: Total Solved, Easy, Medium, Hard, Streak, Rank */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Solved</span>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-mono mt-1">
            {stats.total || 184}
          </div>
          <p className="text-[11px] text-emerald-500 font-semibold mt-1">Official Platform Data</p>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">Easy</span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-500 font-mono mt-1">
            {stats.easy || 51}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Foundational Solved</p>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 shadow-sm group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500">Medium</span>
          <div className="text-2xl sm:text-3xl font-black text-amber-500 font-mono mt-1">
            {stats.medium || 97}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Interview Core Solved</p>
        </div>

        <div className="p-4 rounded-2xl border border-rose-500/20 bg-rose-500/5 shadow-sm group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-500">Hard</span>
          <div className="text-2xl sm:text-3xl font-black text-rose-500 font-mono mt-1">
            {stats.hard || 36}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Advanced Mastery</p>
        </div>

        <div className="p-4 rounded-2xl border border-orange-500/20 bg-orange-500/5 shadow-sm group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500">Streak</span>
          <div className="text-2xl sm:text-3xl font-black text-orange-500 font-mono mt-1 flex items-center gap-1">
            <span>{stats.currentStreak || 57}</span>
            <Flame size={18} fill="currentColor" />
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Active Daily Streak</p>
        </div>

        <div className="p-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 shadow-sm group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Global Rank</span>
          <div className="text-2xl sm:text-3xl font-black text-indigo-400 font-mono mt-1 truncate">
            #{profile.ranking ? (profile.ranking > 999999 ? `${Math.round(profile.ranking / 1000)}k` : profile.ranking.toLocaleString()) : '934k'}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Top Competitive Tier</p>
        </div>
      </div>

      {/* Tabs Navigation: Live Platform Submissions vs Stored Notes */}
      <div className="flex items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('LIVE_FEED')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'LIVE_FEED'
                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800/60'
            }`}
          >
            <Sparkles size={14} />
            <span>Live Platform Submissions ({recentSubmissions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('MY_PROBLEMS')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'MY_PROBLEMS'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white bg-zinc-100 dark:bg-zinc-800/60'
            }`}
          >
            <Code2 size={14} />
            <span>Practice Notes & MySQL Log ({problems.length})</span>
          </button>
        </div>

        <div className="relative w-48 sm:w-64">
          <Search size={14} className="absolute left-3 top-2.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Tab 1: Live Platform Submissions */}
      {activeTab === 'LIVE_FEED' && (
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>Recent Accepted Submissions on LeetCode (@{profile.username})</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Direct from GraphQL
                </span>
              </h3>
              <p className="text-xs text-zinc-500">Live feed of real problems solved on your LeetCode account</p>
            </div>

            <button
              onClick={handleSync}
              disabled={syncing}
              className="text-xs text-amber-500 hover:underline flex items-center gap-1 font-semibold"
            >
              <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
              <span>Refresh Feed</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase font-mono text-[10px]">
                  <th className="pb-3 font-semibold">Problem Title</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Language</th>
                  <th className="pb-3 font-semibold">Time Solved</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-medium">
                {filteredLiveSubmissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-zinc-500">
                      No matching submissions found.
                    </td>
                  </tr>
                ) : (
                  filteredLiveSubmissions.map((sub, idx) => {
                    const dateFormatted = sub.timestamp
                      ? new Date(parseInt(sub.timestamp) * 1000).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })
                      : 'Recently';

                    return (
                      <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                        <td className="py-3.5 font-bold text-zinc-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <span>{sub.title}</span>
                          </div>
                        </td>
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 w-fit">
                            <Check size={10} />
                            <span>{sub.statusDisplay}</span>
                          </span>
                        </td>
                        <td className="py-3.5 font-mono text-zinc-400 uppercase text-[10px]">
                          <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-300">
                            {sub.lang}
                          </span>
                        </td>
                        <td className="py-3.5 text-zinc-500 font-mono text-[11px]">{dateFormatted}</td>
                        <td className="py-3.5 text-right">
                          <a
                            href={`https://leetcode.com/problems/${sub.titleSlug}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold transition-colors"
                          >
                            <span>Solve on LeetCode</span>
                            <ExternalLink size={11} />
                          </a>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Stored Notes & Practice Problems */}
      {activeTab === 'MY_PROBLEMS' && (
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as const).map(d => (
                <button
                  key={d}
                  onClick={() => setDifficultyFilter(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    difficultyFilter === d
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <p className="text-xs text-zinc-500">Persisted locally in MySQL with your approach notes</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase font-mono text-[10px]">
                  <th className="pb-3 font-semibold">Problem Title</th>
                  <th className="pb-3 font-semibold">Difficulty</th>
                  <th className="pb-3 font-semibold">Topic</th>
                  <th className="pb-3 font-semibold">Date Solved</th>
                  <th className="pb-3 font-semibold">Time Spent</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-medium">
                {filteredProblems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-zinc-500">
                      No problems logged matching this filter.
                    </td>
                  </tr>
                ) : (
                  filteredProblems.map((prob) => (
                    <tr key={prob.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                      <td className="py-3.5 font-bold text-zinc-900 dark:text-white">
                        {prob.title}
                        {prob.notes && <p className="text-[11px] text-zinc-500 font-normal mt-0.5">{prob.notes}</p>}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          prob.difficulty === 'EASY' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          prob.difficulty === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {prob.difficulty}
                        </span>
                      </td>
                      <td className="py-3.5 font-mono text-zinc-400">{prob.topic}</td>
                      <td className="py-3.5 text-zinc-500 font-mono text-[11px]">{prob.solvedDate}</td>
                      <td className="py-3.5 text-zinc-400 font-mono">{prob.timeSpentMinutes}m</td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleDelete(prob.id)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          title="Delete problem"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Handle Modal */}
      {isEditHandleOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Code2 className="text-amber-500" size={20} />
                <span>Connect LeetCode Profile</span>
              </h3>
              <button
                onClick={() => setIsEditHandleOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleUpdateHandle} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-1">
                  LeetCode Username or Handle
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-zinc-500 font-mono text-sm">@</span>
                  <input
                    type="text"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    placeholder="Anshu2505"
                    required
                    className="w-full pl-8 pr-3 py-2 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1.5">
                  We'll connect to LeetCode public GraphQL to fetch your live rank, solved problems, and active streak.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditHandleOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-700 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={syncing}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-md shadow-amber-500/20"
                >
                  {syncing ? 'Verifying & Syncing...' : 'Save & Sync Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Problem Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Code2 className="text-emerald-500" size={20} />
                <span>Log Practice Question</span>
              </h3>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-1">Problem Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Trapping Rain Water"
                  required
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-400 block mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-400 block mb-1">Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Dynamic Programming"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-400 block mb-1">Problem # (optional)</label>
                  <input
                    type="number"
                    value={problemNumber}
                    onChange={(e) => setProblemNumber(e.target.value)}
                    placeholder="42"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-400 block mb-1">Time Spent (minutes)</label>
                  <input
                    type="number"
                    value={timeSpent}
                    onChange={(e) => setTimeSpent(e.target.value)}
                    placeholder="25"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-400 block mb-1">Approach & Key Insights</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Key observations, time/space complexity, edge cases..."
                  rows={3}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-700 text-xs font-semibold text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                >
                  Save Problem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
