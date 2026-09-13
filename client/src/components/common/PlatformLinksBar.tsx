import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ExternalLink,
  Code2,
  Github,
  Linkedin,
  Globe,
  Award,
  Edit3,
  Terminal
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface PlatformLinksBarProps {
  variant?: 'banner' | 'compact' | 'sidebar';
}

export const PlatformLinksBar: React.FC<PlatformLinksBarProps> = ({ variant = 'banner' }) => {
  const { user } = useAuth();
  const settings = user?.settings;

  const githubUrl = settings?.githubUrl || 'https://github.com/Anshu2509';
  const leetcodeUrl = settings?.leetcodeUrl || 'https://leetcode.com/u/Anshu2505';
  const linkedinUrl = settings?.linkedinUrl || 'https://www.linkedin.com/in/anshu-raj-687a46277/';
  const codeforcesUrl = settings?.codeforcesUrl || 'https://codeforces.com/profile/Anshu2509';
  const gfgUrl = settings?.gfgUrl || 'https://www.geeksforgeeks.org/user/anshuraj/';
  const portfolioUrl = settings?.portfolioUrl || 'https://github.com/Anshu2509';

  const platforms = [
    {
      name: 'LeetCode',
      url: leetcodeUrl,
      internalRoute: '/leetcode',
      handle: 'Anshu2505',
      badge: '184 Solved • 57d Streak 🔥',
      icon: Code2,
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20 hover:border-amber-500/50 hover:bg-amber-500/20',
      tagColor: 'text-amber-400 bg-amber-500/20'
    },
    {
      name: 'GitHub',
      url: githubUrl,
      handle: 'Anshu2509',
      badge: 'Active Commits',
      icon: Github,
      color: 'text-zinc-100 bg-zinc-800/80 border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800',
      tagColor: 'text-emerald-400 bg-emerald-500/20'
    },
    {
      name: 'LinkedIn',
      url: linkedinUrl,
      handle: 'anshu-raj',
      badge: 'Connected',
      icon: Linkedin,
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20 hover:border-blue-500/50 hover:bg-blue-500/20',
      tagColor: 'text-blue-400 bg-blue-500/20'
    },
    {
      name: 'Codeforces',
      url: codeforcesUrl,
      handle: 'Anshu2509',
      badge: 'Ranked',
      icon: Terminal,
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 hover:border-cyan-500/50 hover:bg-cyan-500/20',
      tagColor: 'text-cyan-400 bg-cyan-500/20'
    },
    {
      name: 'GeeksforGeeks',
      url: gfgUrl,
      handle: 'anshuraj',
      badge: 'Practice',
      icon: Award,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-500/20',
      tagColor: 'text-emerald-400 bg-emerald-500/20'
    },
    {
      name: 'Portfolio',
      url: portfolioUrl,
      handle: 'Live Projects',
      badge: 'Showcase',
      icon: Globe,
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20 hover:border-purple-500/50 hover:bg-purple-500/20',
      tagColor: 'text-purple-400 bg-purple-500/20'
    }
  ];

  if (variant === 'sidebar') {
    return (
      <div className="space-y-1 pt-2">
        <div className="flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
          <span>Profiles</span>
          <Link to="/settings" className="hover:text-emerald-400">
            <Edit3 size={11} />
          </Link>
        </div>
        <div className="flex items-center gap-1.5 px-2">
          <a
            href={leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors"
            title="LeetCode Profile"
          >
            <Code2 size={15} />
          </a>
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700 transition-colors"
            title="GitHub Profile"
          >
            <Github size={15} />
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
            title="LinkedIn Profile"
          >
            <Linkedin size={15} />
          </a>
          <a
            href={codeforcesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors"
            title="Codeforces Profile"
          >
            <Terminal size={15} />
          </a>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        {platforms.slice(0, 3).map((p) => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-semibold transition-all ${p.color}`}
          >
            <p.icon size={13} />
            <span>{p.name}</span>
            <ExternalLink size={10} className="opacity-70" />
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/50 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
            Connected Developer & Coding Profiles
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400">
            Live Links
          </span>
        </div>

        <Link
          to="/settings"
          className="text-xs font-semibold text-emerald-500 hover:underline flex items-center gap-1"
        >
          <Edit3 size={12} />
          <span>Edit URLs</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {platforms.map((p) => {
          const content = (
            <>
              <div className="flex items-center justify-between">
                <p.icon size={18} />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    window.open(p.url, '_blank', 'noopener,noreferrer');
                  }}
                  className="p-1 -mr-1 -mt-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  title={`Open official ${p.name} profile in new tab`}
                >
                  <ExternalLink size={13} className="opacity-60 hover:opacity-100 transition-opacity" />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold truncate">{p.name}</span>
                </div>
                <p className="text-[11px] opacity-80 truncate font-mono mt-0.5">@{p.handle}</p>
              </div>

              <div className="pt-1 border-t border-current/10 flex items-center justify-between">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${p.tagColor}`}>
                  {p.badge}
                </span>
              </div>
            </>
          );

          if (p.internalRoute) {
            return (
              <Link
                key={p.name}
                to={p.internalRoute}
                className={`p-3 rounded-2xl border flex flex-col justify-between gap-2 transition-all hover:scale-[1.02] shadow-sm group ${p.color}`}
                title={`Open ${p.name} tracker in LifeOS`}
              >
                {content}
              </Link>
            );
          }

          return (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-3 rounded-2xl border flex flex-col justify-between gap-2 transition-all hover:scale-[1.02] shadow-sm group ${p.color}`}
            >
              {content}
            </a>
          );
        })}
      </div>
    </div>
  );
};