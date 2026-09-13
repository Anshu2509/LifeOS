import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { PlatformLinksBar } from '../common/PlatformLinksBar';
import {
  LayoutDashboard,
  CalendarCheck2,
  ListTodo,
  CheckCircle2,
  Flame,
  Target,
  Code2,
  Laptop,
  BookOpen,
  Sparkles,
  Timer,
  Calendar,
  BarChart3,
  FileText,
  History,
  StickyNote,
  Settings,
  LogOut,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { theme, setTheme, isDark } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navSections = [
    {
      title: 'CORE',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Today', path: '/today', icon: CalendarCheck2, badge: 'Active' },
        { name: 'Routine Builder', path: '/routine', icon: ListTodo },
      ]
    },
    {
      title: 'PRODUCTIVITY',
      items: [
        { name: 'Tasks', path: '/tasks', icon: CheckCircle2 },
        { name: 'Habits', path: '/habits', icon: Flame },
        { name: 'Focus Timer', path: '/focus', icon: Timer },
        { name: 'Goals', path: '/goals', icon: Target },
      ]
    },
    {
      title: 'LEARNING & SKILLS',
      items: [
        { name: 'LeetCode', path: '/leetcode', icon: Code2 },
        { name: 'Development', path: '/development', icon: Laptop },
        { name: 'Subjects', path: '/subjects', icon: BookOpen },
        { name: 'Skills', path: '/skills', icon: Sparkles },
      ]
    },
    {
      title: 'INSIGHTS & ARCHIVE',
      items: [
        { name: 'Calendar', path: '/calendar', icon: Calendar },
        { name: 'Analytics', path: '/analytics', icon: BarChart3 },
        { name: 'Reports', path: '/reports', icon: FileText },
        { name: 'History', path: '/history', icon: History },
        { name: 'Notes', path: '/notes', icon: StickyNote },
      ]
    }
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex flex-col transition-all duration-300 border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-950
      ${collapsed ? 'w-20' : 'w-64'}
      ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-lg shadow-emerald-500/20">
            <span className="font-extrabold text-xl tracking-wider font-mono">L</span>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-zinc-950 rounded-full animate-pulse"></span>
          </div>
          {!collapsed && (
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight text-zinc-900 dark:text-white">LifeOS</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">PRO</span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">Daily Mastery System</p>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!collapsed && (
              <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {section.title}
              </h3>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen && setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all group ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold border border-emerald-500/20 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900/60'
                    }`
                  }
                  title={collapsed ? item.name : undefined}
                >
                  <item.icon size={18} className="shrink-0 transition-transform group-hover:scale-110" />
                  {!collapsed && (
                    <span className="flex-1 truncate">{item.name}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Profile & Controls */}
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 space-y-2 bg-zinc-50/50 dark:bg-zinc-900/40">
        {/* User preview */}
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 text-white font-bold flex items-center justify-center text-sm shadow">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{user.name}</p>
              <p className="text-[11px] text-zinc-500 truncate">{user.email}</p>
            </div>
          </div>
        )}

        <div className={`flex items-center ${collapsed ? 'flex-col gap-2' : 'justify-between'}`}>
          <button
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <NavLink
            to="/settings"
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            title="Settings"
          >
            <Settings size={16} />
          </NavLink>

          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};