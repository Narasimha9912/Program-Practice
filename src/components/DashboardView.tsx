import { ArrowRight, RotateCcw, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { DashboardStats, User } from '../types.ts';

interface DashboardViewProps {
  stats: DashboardStats | null;
  users: User[];
  activeUserId: number;
  onUserChange: (userId: number) => void;
  onCreateUser: (name: string, email: string) => Promise<void>;
  onResetProgress: () => Promise<void>;
  onOpenCategory: (categoryId: number) => void;
  onOpenQuestion: (questionId: number) => void;
}

export function DashboardView({
  stats,
  users,
  activeUserId,
  onUserChange,
  onCreateUser,
  onResetProgress,
  onOpenCategory,
  onOpenQuestion,
}: DashboardViewProps) {
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [userError, setUserError] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    setUserError('');
    setCreating(true);
    try {
      await onCreateUser(newName.trim(), newEmail.trim());
      setNewName('');
      setNewEmail('');
      setShowAddStudent(false);
    } catch (err) {
      setUserError(err instanceof Error ? err.message : 'Unable to create student profile.');
    } finally {
      setCreating(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetProgress();
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
  };

  if (!stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-64 rounded-xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (stats.progressPercentage / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* Header & Student Profile Control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Progress Dashboard</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Track solved Java problems, remaining challenges, and category mastery for{' '}
            <span className="font-medium text-slate-900">{stats.userName}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeUserId}
            onChange={(e) => onUserChange(Number(e.target.value))}
            aria-label="Select student profile"
            className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setUserError('');
              setShowAddStudent((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            New Student
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Add Student Inline Form */}
      {showAddStudent && (
        <form
          onSubmit={handleAddStudent}
          className="p-5 bg-white border border-slate-200 rounded-xl space-y-4 animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Create Student Profile</h2>
            <button
              type="button"
              onClick={() => setShowAddStudent(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Close
            </button>
          </div>
          {userError && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {userError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Student full name"
              required
              className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-[#F8FAFC] text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="student@example.edu"
              required
              className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-[#F8FAFC] text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Profile'}
            </button>
          </div>
        </form>
      )}

      {/* Confirm Reset Inline Banner */}
      {confirmReset && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
          <p className="text-sm text-amber-950">
            Clear all completed question progress for <strong>{stats.userName}</strong>?
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={resetting}
              onClick={handleReset}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {resetting ? 'Resetting...' : 'Confirm Reset'}
            </button>
          </div>
        </div>
      )}

      {/* 4 Primary KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 bg-white border border-slate-200 rounded-xl">
          <p className="text-xs font-medium text-slate-500">Total Questions</p>
          <p className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
            {stats.totalQuestions}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across 9 Java categories</p>
        </div>
        <div className="p-6 bg-white border border-slate-200 rounded-xl">
          <p className="text-xs font-medium text-slate-500">Completed Questions</p>
          <p className="mt-2 text-3xl sm:text-4xl font-bold text-blue-700 tabular-nums">
            {stats.completedQuestions}
          </p>
          <p className="mt-1 text-xs text-slate-500">Marked solved</p>
        </div>
        <div className="p-6 bg-white border border-slate-200 rounded-xl">
          <p className="text-xs font-medium text-slate-500">Remaining Questions</p>
          <p className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
            {stats.remainingQuestions}
          </p>
          <p className="mt-1 text-xs text-slate-500">Ready to practice</p>
        </div>
        <div className="p-6 bg-white border border-slate-200 rounded-xl">
          <p className="text-xs font-medium text-slate-500">Progress Percentage</p>
          <p className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
            {stats.progressPercentage}%
          </p>
          <div className="mt-3 w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${stats.progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Middle Row: Progress Ring + Difficulty Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-32 h-32 shrink-0">
            <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="12"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#2563EB"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {stats.progressPercentage}%
              </span>
              <span className="text-[11px] text-slate-500">Solved</span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-lg font-semibold text-slate-900">Overall Completion</h2>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed tabular-nums">
              You have completed {stats.completedQuestions} out of {stats.totalQuestions} questions.
              {stats.remainingQuestions > 0
                ? ` Solve ${stats.remainingQuestions} more to reach 100%.`
                : ' Great work — you finished every question!'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 bg-white border border-slate-200 rounded-xl">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Progress by Difficulty</h2>
          <div className="space-y-4">
            {stats.byDifficulty.map((row) => {
              const pct = row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0;
              const barColor =
                row.difficulty === 'Easy'
                  ? 'bg-emerald-600'
                  : row.difficulty === 'Medium'
                    ? 'bg-amber-500'
                    : 'bg-rose-600';
              return (
                <div key={row.difficulty}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-800">{row.difficulty}</span>
                    <span className="text-slate-600 tabular-nums">
                      {row.completed} / {row.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Category Progress + Recent Completions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 p-6 bg-white border border-slate-200 rounded-xl">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Category Breakdown</h2>
          <div className="divide-y divide-slate-200">
            {stats.byCategory.map((cat) => {
              const total = cat.totalQuestions ?? 0;
              const done = cat.completedQuestions ?? 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenCategory(cat.id)}
                  className="w-full py-3.5 flex items-center gap-4 text-left hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <span className="w-6 text-xs font-mono text-slate-400 tabular-nums shrink-0">
                    {String(cat.displayOrder).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-sm mb-1.5">
                      <span className="font-medium text-slate-900 truncate">{cat.name}</span>
                      <span className="text-xs text-slate-600 tabular-nums shrink-0">
                        {done} / {total}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-6 bg-white border border-slate-200 rounded-xl">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Recently Completed</h2>
          {stats.recentCompletions.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">
              No questions marked completed yet. Start practicing to see your activity here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200">
              {stats.recentCompletions.map((item) => (
                <li key={item.questionId}>
                  <button
                    type="button"
                    onClick={() => onOpenQuestion(item.questionId)}
                    className="w-full py-3 text-left hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.categoryName} · {item.difficulty}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
