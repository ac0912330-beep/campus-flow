import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { computeAttendanceStats } from '../hooks/useCampusStore';
import type { AttendanceStatus, CampusState, NavTab } from '../types';
import { formatINR, formatShortDate, getTodayShortDay, SUBJECT_COLOR_MAP } from '../utils/styles';

interface OverviewViewProps {
  state: CampusState;
  onSelectTab: (tab: NavTab) => void;
  onMarkAttendance: (slotId: string, status: AttendanceStatus) => void;
  onRecordPomodoro: (minutes: number) => void;
  onQuickAction: (action: 'task' | 'expense' | 'ai') => void;
}

const TIMER_PRESETS = [
  { label: '25 / 5', study: 25, breakMin: 5 },
  { label: '50 / 10', study: 50, breakMin: 10 },
  { label: '15 / 3', study: 15, breakMin: 3 },
];

export function OverviewView({
  state,
  onSelectTab,
  onMarkAttendance,
  onRecordPomodoro,
  onQuickAction,
}: OverviewViewProps) {
  const attendance = computeAttendanceStats(state);
  const pendingTasks = state.tasks.filter((t) => t.status !== 'completed');
  const totalSpent = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingBudget = state.monthlyBudgetLimit - totalSpent;
  const budgetPct = Math.min(100, Math.round((totalSpent / Math.max(1, state.monthlyBudgetLimit)) * 100));

  const todayDay = getTodayShortDay();
  const todayClasses = state.timetable
    .filter((slot) => slot.day === todayDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Pomodoro state
  const [presetIndex, setPresetIndex] = useState(0);
  const [mode, setMode] = useState<'study' | 'break'>('study');
  const [secondsLeft, setSecondsLeft] = useState(TIMER_PRESETS[0].study * 60);
  const [isRunning, setIsRunning] = useState(false);

  const activePreset = TIMER_PRESETS[presetIndex];
  const totalModeSeconds = (mode === 'study' ? activePreset.study : activePreset.breakMin) * 60;

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (mode === 'study') {
            onRecordPomodoro(activePreset.study);
            setMode('break');
            return activePreset.breakMin * 60;
          } else {
            setMode('study');
            return activePreset.study * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, mode, activePreset, onRecordPomodoro]);

  const selectPreset = (idx: number) => {
    setPresetIndex(idx);
    setIsRunning(false);
    setMode('study');
    setSecondsLeft(TIMER_PRESETS[idx].study * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(totalModeSeconds);
  };

  const timerMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const timerSeconds = String(secondsLeft % 60).padStart(2, '0');
  const timerProgress = Math.max(0, Math.min(100, ((totalModeSeconds - secondsLeft) / totalModeSeconds) * 100));

  // Progress ring math for attendance
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (Math.min(100, attendance.overallPercent) / 100) * ringCircumference;

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {formattedDate} · {state.studentMeta}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {greeting}, {state.studentName.split(' ')[0]}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {attendance.lowCount > 0
              ? `Keep momentum today — ${attendance.lowCount} subject needs attention to stay above 75%.`
              : 'Steady pace ahead. All subjects are currently above the 75% attendance mark.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onQuickAction('task')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('expense')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            Log Expense
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('ai')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            Ask AI
          </button>
        </div>
      </section>

      {/* Quick Stats Bento Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Attendance with ring */}
        <button
          type="button"
          onClick={() => onSelectTab('timetable')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between gap-4 cursor-pointer"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Attendance</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {attendance.overallPercent.toFixed(1)}%
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                attendance.lowCount > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {attendance.lowCount > 0
                ? `${attendance.lowCount} subject below 75%`
                : `${attendance.totalAttended}/${attendance.totalClasses} classes attended`}
            </p>
          </div>
          <div className="relative w-16 h-16 shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                strokeWidth="6"
                fill="none"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className={
                  attendance.overallPercent < 75
                    ? 'stroke-red-500'
                    : 'stroke-emerald-500'
                }
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono tabular-nums font-medium text-slate-600 dark:text-slate-300">
              75% goal
            </span>
          </div>
        </button>

        {/* Pending Assignments */}
        <button
          type="button"
          onClick={() => onSelectTab('tasks')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Assignments</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {pendingTasks.length}
          </p>
          <p className="mt-1 text-xs text-amber-600 dark:text-amber-400 font-medium">
            {pendingTasks.filter((t) => t.priority === 'High').length} high priority due soon
          </p>
        </button>

        {/* Remaining Budget */}
        <button
          type="button"
          onClick={() => onSelectTab('budget')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Remaining Budget</p>
          <p
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              remainingBudget < 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {formatINR(remainingBudget)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {budgetPct}% of {formatINR(state.monthlyBudgetLimit)} spent
          </p>
        </button>

        {/* Daily Study Streak */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Study Streak</p>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {state.studyStreak} days
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {state.completedPomodoros} sessions · {state.focusMinutesTotal} min focused
          </p>
        </div>
      </section>

      {/* Main Bento Split: Today's Classes + Focus Timer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Today's Classes Timeline */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Today&apos;s Classes
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {todayDay} schedule · {todayClasses.length} sessions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('timetable')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Full timetable
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
            {todayClasses.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                No classes scheduled today. Good time for a deep focus block.
              </div>
            ) : (
              todayClasses.map((slot, idx) => {
                const subject = state.subjects.find((s) => s.id === slot.subjectId);
                if (!subject) return null;
                const colors = SUBJECT_COLOR_MAP[subject.color];
                const stateLabel =
                  slot.status === 'present'
                    ? 'Present'
                    : slot.status === 'absent'
                      ? 'Absent'
                      : slot.status === 'cancelled'
                        ? 'Cancelled'
                        : idx === 0
                          ? 'Completed'
                          : idx === 1
                            ? 'Ongoing'
                            : 'Upcoming';

                return (
                  <div
                    key={slot.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-16 shrink-0 pt-0.5">
                        <p className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                          {slot.startTime}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-slate-400">
                          {slot.endTime}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {subject.name}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className={colors.text}>{subject.code}</span>
                          {' · '}
                          {slot.room}
                          {' · '}
                          {subject.professor}
                          {' · '}
                          <span className="font-medium">{stateLabel}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 pl-20 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => onMarkAttendance(slot.id, 'present')}
                        title="Mark Present"
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          slot.status === 'present'
                            ? 'bg-emerald-600 text-white'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkAttendance(slot.id, 'absent')}
                        title="Mark Absent"
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          slot.status === 'absent'
                            ? 'bg-red-600 text-white'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/40'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        Absent
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Embedded Focus Mode (Pomodoro) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                  Focus Mode
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {mode === 'study' ? 'Deep work session' : 'Short recovery break'}
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {TIMER_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => selectPreset(idx)}
                    className={`px-2 py-1 rounded-md text-[11px] font-mono tabular-nums font-medium transition-colors cursor-pointer ${
                      presetIndex === idx
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="py-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setMode('study');
                    setSecondsLeft(activePreset.study * 60);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'study'
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Study ({activePreset.study}m)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setMode('break');
                    setSecondsLeft(activePreset.breakMin * 60);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'break'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  Break ({activePreset.breakMin}m)
                </button>
              </div>

              <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {timerMinutes}:{timerSeconds}
              </div>

              <div className="mt-5 h-1.5 w-full max-w-[260px] mx-auto rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${
                    mode === 'study' ? 'bg-indigo-600 dark:bg-indigo-400' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${timerProgress}%` }}
                />
              </div>

              <div className="mt-6 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Completed today: {state.completedPomodoros}</span>
            <span>Streak: {state.studyStreak} days</span>
          </div>
        </div>
      </section>

      {/* Bottom Row: Upcoming Deadlines + Attendance Alerts / Budget Snapshot */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h3>
            <button
              type="button"
              onClick={() => onSelectTab('tasks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Manage tasks
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {pendingTasks.slice(0, 4).map((task) => (
              <li key={task.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {task.subject} · Due {formatShortDate(task.dueDate)}
                  </p>
                </div>
                <span
                  className={`text-xs font-medium shrink-0 ${
                    task.priority === 'High'
                      ? 'text-red-600 dark:text-red-400'
                      : task.priority === 'Medium'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {task.priority}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
                Attendance Watchlist
              </h3>
              <button
                type="button"
                onClick={() => onSelectTab('timetable')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 mt-1">
              {attendance.perSubject
                .slice()
                .sort((a, b) => a.percent - b.percent)
                .slice(0, 3)
                .map((item) => (
                  <li key={item.subject.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.subject.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.attended}/{item.total} attended
                        {item.isLow
                          ? ` · Need next ${item.classesNeededFor75}`
                          : ` · Safe margin: ${item.canMiss}`}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-sm font-semibold tabular-nums shrink-0 ${
                        item.isLow
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {item.isLow && <AlertTriangle className="w-3.5 h-3.5" />}
                      {item.percent.toFixed(1)}%
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
