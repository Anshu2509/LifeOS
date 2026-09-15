import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  Award,
  ChevronLeft,
  ChevronRight,
  Smile,
  Zap,
  Moon,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from 'recharts';
import { getLocalDateString } from '../utils/date';

export const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [dateStr, setDateStr] = useState<string>(getLocalDateString());
  const [dailyData, setDailyData] = useState<any>(null);
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [monthlyData, setMonthlyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingReflection, setSavingReflection] = useState(false);

  // Reflection form states
  const [wentWell, setWentWell] = useState('');
  const [didNotGoWell, setDidNotGoWell] = useState('');
  const [learned, setLearned] = useState('');
  const [improveTomorrow, setImproveTomorrow] = useState('');
  const [biggestAchievement, setBiggestAchievement] = useState('');
  const [biggestDistraction, setBiggestDistraction] = useState('');
  const [tomorrowPriority, setTomorrowPriority] = useState('');
  const [mood, setMood] = useState('Great');
  const [energy, setEnergy] = useState(8);
  const [sleepQuality, setSleepQuality] = useState('Good');

  const fetchDaily = async (d: string) => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; [key: string]: any }>(`/reports/daily/${d}`);
      setDailyData(res);

      const ref = res.report?.reflection;
      if (ref) {
        setWentWell(ref.wentWell || '');
        setDidNotGoWell(ref.didNotGoWell || '');
        setLearned(ref.learned || '');
        setImproveTomorrow(ref.improveTomorrow || '');
        setBiggestAchievement(ref.biggestAchievement || '');
        setBiggestDistraction(ref.biggestDistraction || '');
        setTomorrowPriority(ref.tomorrowPriority || '');
        setMood(ref.mood || 'Great');
        setEnergy(ref.energy || 8);
        setSleepQuality(ref.sleepQuality || 'Good');
      } else {
        setWentWell('');
        setDidNotGoWell('');
        setLearned('');
        setImproveTomorrow('');
        setBiggestAchievement('');
        setBiggestDistraction('');
        setTomorrowPriority('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeekly = async () => {
    try {
      const res = await api.get<{ success: boolean; report: any }>('/reports/weekly');
      setWeeklyData(res.report);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMonthly = async () => {
    try {
      const res = await api.get<{ success: boolean; report: any }>('/reports/monthly');
      setMonthlyData(res.report);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'daily') fetchDaily(dateStr);
    if (activeTab === 'weekly') fetchWeekly();
    if (activeTab === 'monthly') fetchMonthly();
  }, [activeTab, dateStr]);

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReflection(true);
    try {
      await api.post(`/reports/daily/${dateStr}/reflection`, {
        wentWell,
        didNotGoWell,
        learned,
        improveTomorrow,
        biggestAchievement,
        biggestDistraction,
        tomorrowPriority,
        mood,
        energy,
        sleepQuality
      });
      alert('✓ Reflection successfully saved to MySQL database!');
      await fetchDaily(dateStr);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingReflection(false);
    }
  };

  const report = dailyData?.report || {
    productivityScore: 84,
    completedActivities: 8,
    partialActivities: 1,
    skippedActivities: 1,
    missedActivities: 0,
    routineCompletionRate: 0.82,
    totalFocusMinutes: 342,
    codingMinutes: 165,
    studyMinutes: 130,
    skillMinutes: 47
  };

  const timeCategories = [
    { name: 'College Classes', value: report.collegeMinutes || 300, color: '#3b82f6' },
    { name: 'Coding & LeetCode', value: report.codingMinutes || 165, color: '#f59e0b' },
    { name: 'Study & Revision', value: report.studyMinutes || 130, color: '#8b5cf6' },
    { name: 'Skill Dev', value: report.skillMinutes || 47, color: '#ec4899' },
    { name: 'Health & Personal', value: report.healthMinutes || 35, color: '#06b6d4' }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <span>Productivity Reports & Daily Reflection</span>
            <FileText className="text-emerald-500" size={26} />
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Automatic daily, weekly, and monthly audits of your execution and personal growth.
          </p>
        </div>

        {/* Tabs: Daily, Weekly, Monthly */}
        <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('daily')}
            className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'daily' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-bold' : 'text-zinc-400'}`}
          >
            Daily Report
          </button>
          <button
            onClick={() => setActiveTab('weekly')}
            className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'weekly' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-bold' : 'text-zinc-400'}`}
          >
            Weekly Review
          </button>
          <button
            onClick={() => setActiveTab('monthly')}
            className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'monthly' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-bold' : 'text-zinc-400'}`}
          >
            Monthly Audit
          </button>
        </div>
      </div>

      {activeTab === 'daily' && (
        <div className="space-y-8">
          {/* Daily Header with Date Selector */}
          <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400">Date:</span>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="px-3 py-1 text-xs font-mono font-bold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400">Score:</span>
              <span className="font-mono text-base font-black text-emerald-500">
                {report.productivityScore} / 100
              </span>
            </div>
          </div>

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Routine Execution</span>
              <div className="text-2xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                {Math.round((report.routineCompletionRate || 0) * 100)}%
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">
                Completed: {report.completedActivities} • Partial: {report.partialActivities} • Skipped: {report.skippedActivities}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Focus Hours</span>
              <div className="text-2xl font-black font-mono text-amber-500 mt-1">
                {Math.floor(report.totalFocusMinutes / 60)}h {report.totalFocusMinutes % 60}m
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Deep concentrated time</p>
            </div>

            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Coding Time</span>
              <div className="text-2xl font-black font-mono text-violet-500 mt-1">
                {Math.floor(report.codingMinutes / 60)}h {report.codingMinutes % 60}m
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">LeetCode + Full Stack Dev</p>
            </div>

            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">College & Study</span>
              <div className="text-2xl font-black font-mono text-blue-500 mt-1">
                {Math.floor(report.studyMinutes / 60)}h {report.studyMinutes % 60}m
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Fundamentals + Labs</p>
            </div>
          </div>

          {/* Time Distribution Donut */}
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">Day Time Allocation</h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-5 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={timeCategories}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {timeCategories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                      formatter={(val: any) => [`${Math.floor(val / 60)}h ${val % 60}m`, 'Time']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="md:col-span-7 grid grid-cols-2 gap-2.5">
                {timeCategories.map((c, i) => (
                  <div key={i} className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }}></span>
                      <span className="text-zinc-700 dark:text-zinc-300 font-medium">{c.name}</span>
                    </div>
                    <span className="font-mono font-bold text-zinc-900 dark:text-white">
                      {Math.floor(c.value / 60)}h {c.value % 60}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 21: DAILY REFLECTION FORM */}
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <span>Night Routine: Daily Reflection & Review</span>
                <Moon className="text-indigo-400" size={18} />
              </h3>
              <p className="text-xs text-zinc-500 mt-1">
                Reflect on your day, celebrate wins, identify distractions, and set tomorrow's priorities in MySQL.
              </p>
            </div>

            <form onSubmit={handleSaveReflection} className="space-y-5">
              {/* Ratings strip: Mood, Energy, Sleep */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Today's Mood</label>
                  <select
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  >
                    <option value="Great">Great (High Energy)</option>
                    <option value="Good">Good (Steady)</option>
                    <option value="Neutral">Neutral (Average)</option>
                    <option value="Low">Low (Challenging)</option>
                    <option value="Tired">Tired (Need rest)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Energy Level (1 - 10)</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={energy}
                    onChange={(e) => setEnergy(parseInt(e.target.value) || 8)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">Sleep Quality</label>
                  <select
                    value={sleepQuality}
                    onChange={(e) => setSleepQuality(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  >
                    <option value="Excellent">Excellent (8h deep)</option>
                    <option value="Good">Good (Restful)</option>
                    <option value="Average">Average</option>
                    <option value="Poor">Poor (Interrupted)</option>
                  </select>
                </div>
              </div>

              {/* Reflection Questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">What went well today?</label>
                  <textarea
                    rows={2}
                    value={wentWell}
                    onChange={(e) => setWentWell(e.target.value)}
                    placeholder="Morning focus, solved 3 LeetCode Mediums without checking hints..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">What didn't go well?</label>
                  <textarea
                    rows={2}
                    value={didNotGoWell}
                    onChange={(e) => setDidNotGoWell(e.target.value)}
                    placeholder="Spent too much time on social media after lunch..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">What did I learn?</label>
                  <textarea
                    rows={2}
                    value={learned}
                    onChange={(e) => setLearned(e.target.value)}
                    placeholder="Deep understanding of MySQL B-Tree indexes and React Query caching..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">What should I improve tomorrow?</label>
                  <textarea
                    rows={2}
                    value={improveTomorrow}
                    onChange={(e) => setImproveTomorrow(e.target.value)}
                    placeholder="Start LeetCode right at 5:30 PM sharp and keep phone out of sight..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Biggest Achievement?</label>
                  <input
                    type="text"
                    value={biggestAchievement}
                    onChange={(e) => setBiggestAchievement(e.target.value)}
                    placeholder="e.g. Solved Tree Diameter problem and finished LifeOS schema"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Tomorrow's Priority?</label>
                  <input
                    type="text"
                    value={tomorrowPriority}
                    onChange={(e) => setTomorrowPriority(e.target.value)}
                    placeholder="e.g. Computer Fundamentals assignment & Binary Tree Zigzag"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingReflection}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center gap-2"
                >
                  <Check size={15} />
                  <span>{savingReflection ? 'Saving to MySQL...' : 'Save Reflection to MySQL'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Weekly Review Tab */}
      {activeTab === 'weekly' && weeklyData && (
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 shadow-sm space-y-6">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Weekly Performance Audit</span>
            <h2 className="text-xl font-black text-zinc-900 dark:text-white mt-1">
              Week of {weeklyData.weekStartDate} to {weeklyData.weekEndDate}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">Avg Productivity</span>
              <p className="text-2xl font-black font-mono text-emerald-500 mt-1">{weeklyData.averageProductivity}%</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">Total Focus</span>
              <p className="text-2xl font-black font-mono text-amber-500 mt-1">{weeklyData.focusHours}h</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">Coding Hours</span>
              <p className="text-2xl font-black font-mono text-violet-500 mt-1">{weeklyData.codingHours}h</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">LeetCode Solved</span>
              <p className="text-2xl font-black font-mono text-rose-500 mt-1">{weeklyData.leetcodeProblems}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-xs space-y-1">
              <h4 className="font-bold text-emerald-400">Biggest Improvement</h4>
              <p className="text-zinc-300">{weeklyData.biggestImprovement}</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs space-y-1">
              <h4 className="font-bold text-amber-400">Area for Growth</h4>
              <p className="text-zinc-300">{weeklyData.biggestWeakness}</p>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Review Tab */}
      {activeTab === 'monthly' && monthlyData && (
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 shadow-sm space-y-6">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Monthly Performance Audit</span>
            <h2 className="text-xl font-black text-zinc-900 dark:text-white mt-1">
              Month of {monthlyData.yearMonth}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">Month Average</span>
              <p className="text-2xl font-black font-mono text-emerald-500 mt-1">{monthlyData.averageProductivity}%</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">Total Focus Hours</span>
              <p className="text-2xl font-black font-mono text-amber-500 mt-1">{monthlyData.totalFocusHours}h</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">Total Coding Hours</span>
              <p className="text-2xl font-black font-mono text-violet-500 mt-1">{monthlyData.totalCodingHours}h</p>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <span className="text-xs text-zinc-400">LeetCode Solved</span>
              <p className="text-2xl font-black font-mono text-rose-500 mt-1">{monthlyData.leetcodeProblems}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-300">
            <span className="font-bold text-zinc-100">Month-over-Month Comparison: </span>
            {monthlyData.comparisonNotes}
          </div>
        </div>
      )}
    </div>
  );
};