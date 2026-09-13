import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../api/client';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Laptop,
  Check,
  Bell,
  Volume2,
  Target,
  Shield,
  User as UserIcon,
  Code2,
  Github,
  Linkedin,
  Terminal,
  Globe,
  Lock,
  KeyRound
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [dailyFocus, setDailyFocus] = useState(user?.settings?.dailyFocusTargetMinutes || 300);
  const [dailyLeetCode, setDailyLeetCode] = useState(user?.settings?.dailyLeetCodeTarget || 3);
  const [soundEnabled, setSoundEnabled] = useState(user?.settings?.soundEnabled ?? true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.settings?.notificationsEnabled ?? true);
  const [githubUrl, setGithubUrl] = useState(user?.settings?.githubUrl || 'https://github.com/Anshu2509');
  const [leetcodeUrl, setLeetcodeUrl] = useState(user?.settings?.leetcodeUrl || 'https://leetcode.com/u/Anshu2505');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.settings?.linkedinUrl || 'https://www.linkedin.com/in/anshu-raj-687a46277/');
  const [codeforcesUrl, setCodeforcesUrl] = useState(user?.settings?.codeforcesUrl || 'https://codeforces.com/profile/Anshu2509');
  const [gfgUrl, setGfgUrl] = useState(user?.settings?.gfgUrl || 'https://www.geeksforgeeks.org/user/anshuraj/');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.settings?.portfolioUrl || 'https://github.com/Anshu2509');
  const [saving, setSaving] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await api.post<{ success: boolean; message: string }>('/auth/change-password', {
        currentPassword,
        newPassword
      });
      setPasswordSuccess(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err: any) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put<any>('/auth/settings', {
        theme,
        dailyFocusTargetMinutes: parseInt(String(dailyFocus)),
        dailyLeetCodeTarget: parseInt(String(dailyLeetCode)),
        soundEnabled,
        notificationsEnabled
      });
      updateUser({ settings: res.settings });
      alert('✓ Settings saved to MySQL database!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
          <span>LifeOS Settings & Preferences</span>
          <SettingsIcon className="text-zinc-400" size={26} />
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Configure interface theme, daily targets, and preferences persisted in MySQL.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Details */}
        <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">User Account</h3>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-black text-xl flex items-center justify-center shadow-lg">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <h4 className="text-base font-bold text-zinc-900 dark:text-white">{user?.name}</h4>
              <p className="text-xs text-zinc-500">{user?.email}</p>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mt-1 inline-block">
                MySQL Authenticated User
              </span>
            </div>
          </div>
        </div>

        {/* Section 38: Dark Mode Theme Switcher */}
        <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Appearance & Theme</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Choose your preferred visual theme</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'dark', label: 'Dark Mode', icon: Moon },
              { id: 'light', label: 'Light Mode', icon: Sun },
              { id: 'system', label: 'System Sync', icon: Laptop },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id as any)}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${
                  theme === t.id
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20 font-bold'
                    : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <t.icon size={20} className="mb-2" />
                <span className="text-xs">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Connected Platform & Coding Profile URLs */}
        <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Connected Coding & Developer Profiles</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Links displayed on your Dashboard, LeetCode, and Development pages</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Code2 size={13} className="text-amber-500" /> LeetCode Profile URL
              </label>
              <input
                type="url"
                value={leetcodeUrl}
                onChange={(e) => setLeetcodeUrl(e.target.value)}
                placeholder="https://leetcode.com/u/Anshu2509"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Github size={13} className="text-zinc-200" /> GitHub Profile URL
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/Anshu2509"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Linkedin size={13} className="text-blue-500" /> LinkedIn Profile URL
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/anshu-raj-687a46277/"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Terminal size={13} className="text-cyan-500" /> Codeforces Profile URL
              </label>
              <input
                type="url"
                value={codeforcesUrl}
                onChange={(e) => setCodeforcesUrl(e.target.value)}
                placeholder="https://codeforces.com/profile/Anshu2509"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                GeeksforGeeks Profile URL
              </label>
              <input
                type="url"
                value={gfgUrl}
                onChange={(e) => setGfgUrl(e.target.value)}
                placeholder="https://www.geeksforgeeks.org/user/anshuraj/"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1 flex items-center gap-1.5">
                <Globe size={13} className="text-purple-500" /> Portfolio Website URL
              </label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/Anshu2509"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        {/* Daily Productivity Targets */}
        <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">Daily Targets</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Used for calculating your algorithmic productivity score</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Daily Focus Target (Minutes)
              </label>
              <input
                type="number"
                value={dailyFocus}
                onChange={(e) => setDailyFocus(parseInt(e.target.value) || 300)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-zinc-500">300 minutes = 5 hours deep work target</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">
                Daily LeetCode Target (Problems)
              </label>
              <input
                type="number"
                value={dailyLeetCode}
                onChange={(e) => setDailyLeetCode(parseInt(e.target.value) || 3)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[10px] text-zinc-500">Default: 3 problems / day target</span>
            </div>
          </div>
        </div>

        {/* Security & Password Management */}
        <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <Lock size={15} className="text-emerald-500" />
                <span>Security & Password</span>
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">Change your account password stored securely in MySQL (bcrypt)</p>
            </div>
          </div>

          {passwordError && (
            <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-medium">
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="p-3 text-xs rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium flex items-center gap-2">
              <Check size={16} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Current Password (Optional)</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handlePasswordChange}
              disabled={passwordLoading || !newPassword}
              className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs border border-zinc-700 disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              <KeyRound size={14} />
              <span>{passwordLoading ? 'Updating...' : 'Update Password'}</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center gap-2"
          >
            <Check size={15} />
            <span>{saving ? 'Saving...' : 'Save Settings to MySQL'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};