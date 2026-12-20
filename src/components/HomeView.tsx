import { ArrowRight, Code2 } from 'lucide-react';
import { useState } from 'react';
import type { Category, DashboardStats } from '../types.ts';

interface HomeViewProps {
  categories: Category[];
  stats: DashboardStats | null;
  onStartPracticing: () => void;
  onSelectCategory: (categoryId: number) => void;
  onOpenDashboard: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_java_practice_1797752576016.jpg';

export function HomeView({
  categories,
  stats,
  onStartPracticing,
  onSelectCategory,
  onOpenDashboard,
}: HomeViewProps) {
  const [imgError, setImgError] = useState(false);

  const totalQuestions = stats?.totalQuestions ?? categories.reduce((sum, c) => sum + (c.totalQuestions ?? 0), 0);
  const completedQuestions = stats?.completedQuestions ?? 0;
  const remainingQuestions = Math.max(0, totalQuestions - completedQuestions);
  const progressPct = stats?.progressPercentage ?? 0;

  return (
    <div className="animate-fade-in">
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-700 mb-3">
              Java 21 · Spring Boot · MySQL Portfolio Project
            </p>
            <h1
              className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Programming Practice Platform
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Build stronger Java fundamentals and problem-solving confidence with curated coding
              questions, step-by-step hints, clean Java 21 solutions, and real progress tracking
              across nine core topics.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartPracticing}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Practicing
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                View Dashboard
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[360px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
              {!imgError ? (
                <img
                  src={HERO_IMAGE}
                  alt="Isometric illustration of structured Java programming steps and algorithmic blocks"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 p-8 text-center">
                  <Code2 className="w-12 h-12 text-blue-600 mb-3" />
                  <p className="text-sm font-medium text-slate-700">Structured Java Problem Solving</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Summary Strip below hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Total Questions</p>
            <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {totalQuestions}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Programming Topics</p>
            <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {categories.length}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Completed</p>
            <p className="mt-1 text-2xl sm:text-3xl font-bold text-blue-700 tabular-nums">
              {completedQuestions}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Overall Progress</p>
            <p className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
              {progressPct}%
            </p>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {remainingQuestions} remaining
            </p>
          </div>
        </div>
      </section>

      {/* Programming Categories Grid */}
      <section className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Programming Topics
              </h2>
              <p className="mt-2 text-slate-600 max-w-2xl">
                Select any category to begin solving Easy, Medium, and Hard Java challenges tailored
                to that concept.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartPracticing}
              className="text-sm font-medium text-blue-700 hover:text-blue-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse all questions
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => {
              const total = cat.totalQuestions ?? 0;
              const done = cat.completedQuestions ?? 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="group text-left flex flex-col p-6 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-blue-300 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500 mb-3">
                    <span className="font-mono font-medium tabular-nums">
                      {String(cat.displayOrder).padStart(2, '0')}
                    </span>
                    <span className="tabular-nums">
                      {done} of {total} solved
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                    {cat.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-200/80">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700 tabular-nums">{pct}% complete</span>
                      <span className="text-blue-700 font-medium inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Practice
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
