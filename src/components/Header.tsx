import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Moon, Search, Sun, X } from 'lucide-react';
import { DIRECTORY_CONTACTS, INITIAL_CAMPUS_EVENTS, STUDENT_AVATAR_URL } from '../data/seedData';
import type { CampusState, NavTab } from '../types';

interface HeaderProps {
  activeTab: NavTab;
  pageTitle: string;
  state: CampusState;
  onToggleTheme: () => void;
  onSelectTab: (tab: NavTab) => void;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}

interface SearchHit {
  id: string;
  label: string;
  meta: string;
  tab: NavTab;
}

export function Header({
  pageTitle,
  state,
  onToggleTheme,
  onSelectTab,
  onMarkAllRead,
  onMarkRead,
}: HeaderProps) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchHits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: SearchHit[] = [];

    for (const s of state.subjects) {
      if (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.professor.toLowerCase().includes(q)
      ) {
        hits.push({ id: `sub-${s.id}`, label: s.name, meta: `${s.code} · Timetable`, tab: 'timetable' });
      }
    }
    for (const t of state.tasks) {
      if (t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q)) {
        hits.push({ id: `tsk-${t.id}`, label: t.title, meta: `${t.subject} · Tasks`, tab: 'tasks' });
      }
    }
    for (const r of state.resources) {
      if (
        r.title.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.tags.some((tag) => tag.toLowerCase().includes(q))
      ) {
        hits.push({ id: `res-${r.id}`, label: r.title, meta: `${r.category} · Study Hub`, tab: 'study' });
      }
    }
    for (const ev of INITIAL_CAMPUS_EVENTS) {
      if (ev.title.toLowerCase().includes(q) || ev.category.toLowerCase().includes(q)) {
        hits.push({ id: `evt-${ev.id}`, label: ev.title, meta: `${ev.date} · Events`, tab: 'events' });
      }
    }
    for (const c of DIRECTORY_CONTACTS) {
      if (c.office.toLowerCase().includes(q) || c.person.toLowerCase().includes(q)) {
        hits.push({ id: `dir-${c.id}`, label: c.office, meta: `${c.person} · Directory`, tab: 'directory' });
      }
    }
    return hits.slice(0, 7);
  }, [query, state.subjects, state.tasks, state.resources]);

  const studentInitials = state.studentName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0F172A]/85 backdrop-blur-md">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Contextual title */}
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-white whitespace-nowrap truncate">
            {pageTitle}
          </h1>
        </div>

        {/* Search + utilities */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Global search */}
          <div ref={searchRef} className="relative hidden sm:block w-56 md:w-72 lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search classes, notes, tasks..."
              aria-label="Global campus search"
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {searchFocused && query.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-full min-w-[280px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden z-40">
                {searchHits.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                    No matching campus items found.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                    {searchHits.map((hit) => (
                      <li key={hit.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTab(hit.tab);
                            setSearchFocused(false);
                            setQuery('');
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                        >
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {hit.label}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {hit.meta}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={state.theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {state.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-indigo-600 text-white text-[10px] font-mono font-semibold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden z-40">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
                  {state.notifications.map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onMarkRead(n.id);
                          onSelectTab(n.targetTab);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer ${
                          !n.read ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                            {n.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {n.detail}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Student avatar */}
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={`${state.studentName} — ${state.studentMeta}`}
          >
            {avatarFailed ? (
              <span className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {studentInitials}
              </span>
            ) : (
              <img
                src={STUDENT_AVATAR_URL}
                alt={state.studentName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            )}
            <span className="hidden lg:block text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
              {state.studentName.split(' ')[0]}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
