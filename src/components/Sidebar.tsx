import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  BookOpen,
  UtensilsCrossed,
  Wallet,
  CalendarHeart,
  PhoneCall,
  Bot,
  PanelLeftClose,
  PanelLeftOpen,
  GraduationCap,
} from 'lucide-react';
import type { NavTab } from '../types';

export interface NavItemConfig {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'timetable', label: 'Timetable & Attendance', shortLabel: 'Schedule', icon: CalendarDays },
  { id: 'tasks', label: 'Tasks & Assignments', shortLabel: 'Tasks', icon: CheckSquare },
  { id: 'study', label: 'Study Hub', shortLabel: 'Study', icon: BookOpen },
  { id: 'hostel', label: 'Hostel & Mess', shortLabel: 'Hostel', icon: UtensilsCrossed },
  { id: 'budget', label: 'Budget', shortLabel: 'Budget', icon: Wallet },
  { id: 'events', label: 'Events', shortLabel: 'Events', icon: CalendarHeart },
  { id: 'directory', label: 'Directory', shortLabel: 'Directory', icon: PhoneCall },
  { id: 'assistant', label: 'AI Assistant', shortLabel: 'AI Tutor', icon: Bot },
];

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  lowAttendanceCount: number;
  pendingTaskCount: number;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  lowAttendanceCount,
  pendingTaskCount,
}: SidebarProps) {
  return (
    <aside
      className={`hidden md:flex flex-col shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] transition-[width] duration-200 ease-out sticky top-0 h-screen ${
        collapsed ? 'w-[72px]' : 'w-[252px]'
      }`}
    >
      {/* Brand zone */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          title="Campus Flow"
        >
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          {!collapsed && (
            <span className="font-display font-bold text-[17px] tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
              Campus Flow
            </span>
          )}
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const alertCount =
            item.id === 'timetable'
              ? lowAttendanceCount
              : item.id === 'tasks'
                ? pendingTaskCount
                : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`group w-full flex items-center gap-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2'
              } ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                }`}
              />
              {!collapsed && (
                <>
                  <span className="truncate whitespace-nowrap flex-1 text-left">{item.label}</span>
                  {alertCount > 0 && (
                    <span
                      className={`text-[11px] font-mono tabular-nums font-medium ${
                        item.id === 'timetable'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.id === 'timetable' ? `${alertCount}!` : alertCount}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Expand button when collapsed */}
      {collapsed && (
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}
    </aside>
  );
}
