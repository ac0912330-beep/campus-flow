import { useEffect, useRef, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { CampusState, ExpenseCategory, ExpenseItem } from '../types';
import { formatINR, formatShortDate } from '../utils/styles';

const CATEGORIES: ExpenseCategory[] = ['Food', 'Travel', 'Stationery', 'Subscriptions'];

const CATEGORY_BAR_COLOR: Record<ExpenseCategory, string> = {
  Food: 'bg-indigo-600 dark:bg-indigo-400',
  Travel: 'bg-emerald-500',
  Stationery: 'bg-amber-500',
  Subscriptions: 'bg-sky-500',
};

interface BudgetViewProps {
  state: CampusState;
  focusFormSignal: number;
  onSetBudgetLimit: (limit: number) => void;
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export function BudgetView({
  state,
  focusFormSignal,
  onSetBudgetLimit,
  onAddExpense,
  onDeleteExpense,
}: BudgetViewProps) {
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitInput, setLimitInput] = useState(String(state.monthlyBudgetLimit));
  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpenseCategory>('All');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusFormSignal > 0) {
      titleInputRef.current?.focus();
    }
  }, [focusFormSignal]);

  const totalSpent = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = state.monthlyBudgetLimit - totalSpent;
  const pct = Math.min(100, Math.round((totalSpent / Math.max(1, state.monthlyBudgetLimit)) * 100));

  const categoryTotals = CATEGORIES.map((cat) => {
    const sum = state.expenses
      .filter((e) => e.category === cat)
      .reduce((acc, e) => acc + e.amount, 0);
    return { cat, sum, share: totalSpent > 0 ? Math.round((sum / totalSpent) * 100) : 0 };
  });

  const visibleExpenses = state.expenses
    .filter((e) => (categoryFilter === 'All' ? true : e.category === categoryFilter))
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleSaveLimit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(limitInput);
    if (Number.isFinite(numeric) && numeric >= 500) {
      onSetBudgetLimit(numeric);
      setEditingLimit(false);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;
    onAddExpense({
      title: title.trim(),
      category,
      amount: Math.round(numericAmount),
      date,
    });
    setTitle('');
    setAmount('');
  };

  return (
    <div className="space-y-6">
      {/* Budget Summary */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Monthly Pocket Money Tracker
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatINR(totalSpent)}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                spent of {formatINR(state.monthlyBudgetLimit)}
              </span>
            </div>
          </div>

          {editingLimit ? (
            <form onSubmit={handleSaveLimit} className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                min={500}
                step={100}
                value={limitInput}
                onChange={(e) => setLimitInput(e.target.value)}
                aria-label="Monthly limit in INR"
                className="w-32 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingLimit(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setLimitInput(String(state.monthlyBudgetLimit));
                setEditingLimit(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Limit
            </button>
          )}
        </div>

        <div className="space-y-2">
          <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                remaining < 0
                  ? 'bg-red-500'
                  : pct > 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-slate-500 dark:text-slate-400">{pct}% utilized</span>
            <span
              className={`font-medium ${
                remaining < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {remaining < 0
                ? `Over budget by ${formatINR(Math.abs(remaining))}`
                : `${formatINR(remaining)} remaining`}
            </span>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          {categoryTotals.map((item) => (
            <div key={item.cat} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">{item.cat}</span>
                <span className="font-mono tabular-nums text-slate-400">{item.share}%</span>
              </div>
              <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatINR(item.sum)}
              </p>
              <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full ${CATEGORY_BAR_COLOR[item.cat]}`}
                  style={{ width: `${item.share}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Expense + Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
          <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            Log Expense
          </h3>
          <form onSubmit={handleAddExpense} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Description
              </label>
              <input
                ref={titleInputRef}
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cafeteria Sandwich & Coffee"
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="150"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-sm tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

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

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Expense
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Recent Transactions
            </h3>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full">
              {(['All', ...CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {visibleExpenses.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No transactions in this category.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleExpenses.map((exp) => (
                <li key={exp.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {exp.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {exp.category} · {formatShortDate(exp.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatINR(exp.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label={`Delete ${exp.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
