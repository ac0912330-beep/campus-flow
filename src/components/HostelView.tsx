import { useState } from 'react';
import { CheckCircle2, Clock, Plus, Trash2, XCircle } from 'lucide-react';
import { MESS_MENU } from '../data/seedData';
import type { CampusState, FoodRating, FullDayOfWeek, OutpassRequest } from '../types';
import { formatShortDate, getTodayFullDay } from '../utils/styles';

const FULL_DAYS: FullDayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const RATING_OPTIONS: { value: FoodRating; emoji: string; label: string }[] = [
  { value: 'great', emoji: '😋', label: 'Great' },
  { value: 'good', emoji: '🙂', label: 'Good' },
  { value: 'okay', emoji: '😐', label: 'Okay' },
  { value: 'poor', emoji: '😕', label: 'Poor' },
];

interface HostelViewProps {
  state: CampusState;
  onRateFood: (day: FullDayOfWeek, rating: FoodRating) => void;
  onAddOutpass: (req: Omit<OutpassRequest, 'id' | 'status' | 'createdAt'>) => void;
  onDeleteOutpass: (id: string) => void;
}

export function HostelView({
  state,
  onRateFood,
  onAddOutpass,
  onDeleteOutpass,
}: HostelViewProps) {
  const [selectedDay, setSelectedDay] = useState<FullDayOfWeek>(getTodayFullDay());
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [returnTime, setReturnTime] = useState('21:00');
  const [destination, setDestination] = useState('');
  const [reason, setReason] = useState('');

  const menu = MESS_MENU[selectedDay];
  const currentRating = state.messRatings[selectedDay];

  const handleSubmitOutpass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim() || !reason.trim()) return;
    onAddOutpass({
      date,
      returnTime,
      destination: destination.trim(),
      reason: reason.trim(),
    });
    setDestination('');
    setReason('');
  };

  return (
    <div className="space-y-6">
      {/* Mess Menu Section */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Daily Mess Menu
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Nilgiri Dining Hall · Switch days to preview the week
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full">
            {FULL_DAYS.map((day) => (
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

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {(
            [
              { title: 'Breakfast', time: '07:30 – 09:30 AM', items: menu.breakfast },
              { title: 'Lunch', time: '12:30 – 02:30 PM', items: menu.lunch },
              { title: 'Snacks', time: '04:45 – 05:45 PM', items: menu.snacks },
              { title: 'Dinner', time: '07:30 – 09:30 PM', items: menu.dinner },
            ] as const
          ).map((meal) => (
            <div key={meal.title} className="space-y-2.5">
              <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                  {meal.title}
                </h3>
                <p className="text-[11px] font-mono tabular-nums text-slate-400">{meal.time}</p>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {meal.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Food Rating Widget */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Rate {selectedDay}&apos;s Food
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentRating
                ? `Feedback saved for ${selectedDay}: ${currentRating}.`
                : 'Share quick feedback to help the mess committee improve menus.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {RATING_OPTIONS.map((opt) => {
              const selected = currentRating === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onRateFood(selectedDay, opt.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span aria-hidden="true">{opt.emoji}</span>
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Outpass / Leave Request Tracker */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            Request Outpass / Leave
          </h3>
          <form onSubmit={handleSubmitOutpass} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Return Time
                </label>
                <input
                  type="time"
                  required
                  value={returnTime}
                  onChange={(e) => setReturnTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Destination
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. City Central Library"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Reason
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Brief reason for warden approval..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Submit Outpass Request
            </button>
          </form>
        </div>

        {/* History list */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Outpass History
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {state.outpasses.length} requests
            </span>
          </div>

          {state.outpasses.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No outpass requests submitted yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {state.outpasses.map((op) => {
                const StatusIcon =
                  op.status === 'Approved'
                    ? CheckCircle2
                    : op.status === 'Rejected'
                      ? XCircle
                      : Clock;
                const statusColor =
                  op.status === 'Approved'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : op.status === 'Rejected'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-amber-600 dark:text-amber-400';

                return (
                  <li key={op.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {op.destination}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {formatShortDate(op.date)} · Return by {op.returnTime}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{op.reason}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${statusColor}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {op.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteOutpass(op.id)}
                        aria-label="Delete outpass request"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
