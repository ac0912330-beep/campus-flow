import { useState } from 'react';
import { AlertTriangle, Ban, Check, X } from 'lucide-react';
import { computeAttendanceStats } from '../hooks/useCampusStore';
import type { AttendanceStatus, CampusState, DayOfWeek } from '../types';
import { getTodayShortDay, SUBJECT_COLOR_MAP } from '../utils/styles';

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface TimetableViewProps {
  state: CampusState;
  onMarkAttendance: (slotId: string, status: AttendanceStatus) => void;
}

export function TimetableView({ state, onMarkAttendance }: TimetableViewProps) {
  const [selectedDay, setSelectedDay] = useState<'All' | DayOfWeek>(getTodayShortDay());
  const stats = computeAttendanceStats(state);

  const visibleDays = selectedDay === 'All' ? DAYS : [selectedDay];

  return (
    <div className="space-y-6">
      {/* Subject-wise Attendance Summary */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Attendance Overview
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Mark any class below as Present, Absent, or Cancelled to recalculate live totals.
            </p>
          </div>
          <div className="flex items-baseline gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall</span>
            <span
              className={`font-mono text-3xl font-semibold tabular-nums ${
                stats.overallPercent < 75
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {stats.overallPercent.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              ({stats.totalAttended}/{stats.totalClasses})
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-5 pt-5">
          {stats.perSubject.map((item) => {
            const color = SUBJECT_COLOR_MAP[item.subject.color];
            return (
              <div key={item.subject.id} className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {item.subject.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className={color.text}>{item.subject.code}</span>
                      {' · '}
                      {item.subject.professor}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-mono text-sm font-semibold tabular-nums ${
                        item.isLow
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {item.percent.toFixed(1)}%
                    </span>
                    <p className="text-[11px] font-mono tabular-nums text-slate-400">
                      {item.attended}/{item.total}
                    </p>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      item.isLow ? 'bg-red-500' : color.bar
                    }`}
                    style={{ width: `${Math.min(100, item.percent)}%` }}
                  />
                </div>

                {item.isLow ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Below 75% · Attend next {item.classesNeededFor75} class
                    {item.classesNeededFor75 === 1 ? '' : 'es'}
                  </p>
                ) : (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    Above threshold · Can miss {item.canMiss} safely
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Timetable Selector & Schedule */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Weekly Class Schedule
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Monday through Saturday · Click a marked status again to clear it
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setSelectedDay('All')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedDay === 'All'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Week
            </button>
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedDay === day
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6 pt-5">
          {visibleDays.map((day) => {
            const slots = state.timetable
              .filter((s) => s.day === day)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            return (
              <div key={day}>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                  {day}
                  <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                    {slots.length} {slots.length === 1 ? 'class' : 'classes'}
                  </span>
                </h4>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
                  {slots.map((slot) => {
                    const subject = state.subjects.find((s) => s.id === slot.subjectId);
                    if (!subject) return null;
                    const subStats = stats.perSubject.find((p) => p.subject.id === subject.id);
                    const color = SUBJECT_COLOR_MAP[subject.color];

                    return (
                      <div
                        key={slot.id}
                        className={`py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                          slot.status === 'cancelled' ? 'opacity-65' : ''
                        }`}
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-24 shrink-0 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 pt-0.5">
                            {slot.startTime} – {slot.endTime}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span
                                className={`text-sm font-semibold text-slate-900 dark:text-white ${
                                  slot.status === 'cancelled' ? 'line-through' : ''
                                }`}
                              >
                                {subject.name}
                              </span>
                              {subStats?.isLow && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
                                  <AlertTriangle className="w-3 h-3" />
                                  {subStats.percent.toFixed(0)}%
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              <span className={color.text}>{subject.code}</span>
                              {' · '}
                              {slot.type}
                              {' · '}
                              {slot.room}
                              {' · '}
                              {subject.professor}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onMarkAttendance(slot.id, 'present')}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              slot.status === 'absent'
                                ? 'bg-red-600 text-white'
                                : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/40'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                            Absent
                          </button>
                          <button
                            type="button"
                            onClick={() => onMarkAttendance(slot.id, 'cancelled')}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              slot.status === 'cancelled'
                                ? 'bg-slate-700 text-white dark:bg-slate-600'
                                : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Cancelled
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
