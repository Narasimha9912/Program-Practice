import {
  Check,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  Lightbulb,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Category, Difficulty, Question } from '../types.ts';

interface PracticeViewProps {
  categories: Category[];
  questions: Question[];
  loading: boolean;
  searchQuery: string;
  selectedCategoryId: number;
  selectedDifficulty: Difficulty | 'All';
  selectedStatus: 'all' | 'completed' | 'remaining';
  onSearchChange: (value: string) => void;
  onCategoryChange: (categoryId: number) => void;
  onDifficultyChange: (difficulty: Difficulty | 'All') => void;
  onStatusChange: (status: 'all' | 'completed' | 'remaining') => void;
  onToggleComplete: (question: Question) => Promise<void>;
  onOpenCreate: () => void;
  onOpenEdit: (question: Question) => void;
  onDeleteQuestion: (id: number) => Promise<void>;
  initialQuestionId?: number | null;
  onInitialQuestionConsumed?: () => void;
}

const DIFFICULTIES: (Difficulty | 'All')[] = ['All', 'Easy', 'Medium', 'Hard'];

const STARTER_JAVA_TEMPLATE = `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your Java solution here

        sc.close();
    }
}`;

function draftStorageKey(questionId: number): string {
  return `ppp_draft_${questionId}`;
}

function loadDraft(questionId: number): string {
  try {
    return window.localStorage.getItem(draftStorageKey(questionId)) ?? STARTER_JAVA_TEMPLATE;
  } catch {
    return STARTER_JAVA_TEMPLATE;
  }
}

function saveDraft(questionId: number, code: string): void {
  try {
    window.localStorage.setItem(draftStorageKey(questionId), code);
  } catch {
    // Ignore storage quota errors
  }
}

function difficultyTextClass(difficulty: Difficulty): string {
  if (difficulty === 'Easy') return 'text-emerald-700';
  if (difficulty === 'Medium') return 'text-amber-700';
  return 'text-rose-700';
}

export function PracticeView({
  categories,
  questions,
  loading,
  searchQuery,
  selectedCategoryId,
  selectedDifficulty,
  selectedStatus,
  onSearchChange,
  onCategoryChange,
  onDifficultyChange,
  onStatusChange,
  onToggleComplete,
  onOpenCreate,
  onOpenEdit,
  onDeleteQuestion,
  initialQuestionId,
  onInitialQuestionConsumed,
}: PracticeViewProps) {
  const [activeId, setActiveId] = useState<number | null>(initialQuestionId ?? null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [draftCode, setDraftCode] = useState<string>(STARTER_JAVA_TEMPLATE);
  const [draftSaved, setDraftSaved] = useState(false);

  const detailRef = useRef<HTMLElement | null>(null);
  const prevActiveIdRef = useRef<number | null>(null);

  // Consume initialQuestionId once when arriving from Dashboard/Home/Create
  useEffect(() => {
    if (initialQuestionId && questions.some((q) => q.id === initialQuestionId)) {
      setActiveId(initialQuestionId);
      onInitialQuestionConsumed?.();
    }
  }, [initialQuestionId, questions, onInitialQuestionConsumed]);

  // Keep a valid question selected when filters change
  useEffect(() => {
    if (questions.length === 0) {
      setActiveId(null);
      return;
    }
    if (!activeId || !questions.some((q) => q.id === activeId)) {
      setActiveId(questions[0].id);
    }
  }, [questions, activeId]);

  const activeQuestion = questions.find((q) => q.id === activeId) ?? null;

  // Reset UI toggles and load saved draft ONLY when switching to a different question
  useEffect(() => {
    if (activeId !== prevActiveIdRef.current) {
      prevActiveIdRef.current = activeId;
      setShowHint(false);
      setShowSolution(false);
      setCopiedSolution(false);
      setCopiedDraft(false);
      setConfirmDeleteId(null);
      setDraftSaved(false);
      if (activeId) {
        setDraftCode(loadDraft(activeId));
      }
    }
  }, [activeId]);

  const handleSelectQuestion = (id: number) => {
    setActiveId(id);
    if (window.innerWidth < 1024 && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDraftChange = (value: string) => {
    setDraftCode(value);
    if (activeQuestion) {
      saveDraft(activeQuestion.id, value);
      setDraftSaved(true);
    }
  };

  const handleEditorKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${draftCode.slice(0, start)}    ${draftCode.slice(end)}`;
      handleDraftChange(updated);
      window.requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleResetDraft = () => {
    if (!activeQuestion) return;
    setDraftCode(STARTER_JAVA_TEMPLATE);
    saveDraft(activeQuestion.id, STARTER_JAVA_TEMPLATE);
    setDraftSaved(false);
  };

  const handleCopy = async (text: string, type: 'solution' | 'draft') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'solution') {
        setCopiedSolution(true);
        setTimeout(() => setCopiedSolution(false), 1800);
      } else {
        setCopiedDraft(true);
        setTimeout(() => setCopiedDraft(false), 1800);
      }
    } catch {
      if (type === 'solution') setCopiedSolution(false);
      else setCopiedDraft(false);
    }
  };

  const handleToggle = async (question: Question) => {
    setTogglingId(question.id);
    try {
      await onToggleComplete(question);
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    try {
      await onDeleteQuestion(confirmDeleteId);
      setConfirmDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const lineCount = Math.max(1, draftCode.split('\n').length);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-fade-in">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Practice Questions</h1>
          <p className="mt-1.5 text-sm text-slate-600 tabular-nums">
            Showing {questions.length} Java programming {questions.length === 1 ? 'problem' : 'problems'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Question
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 bg-white border border-slate-200 rounded-xl mb-6 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search questions by name or topic..."
              aria-label="Search questions"
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-300 bg-[#F8FAFC] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedCategoryId}
              onChange={(e) => onCategoryChange(Number(e.target.value))}
              aria-label="Filter by category"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-[#F8FAFC] text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value={0}>All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) =>
                onStatusChange(e.target.value as 'all' | 'completed' | 'remaining')
              }
              aria-label="Filter by completion status"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-[#F8FAFC] text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="remaining">Remaining</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Filter by difficulty"
          >
            {DIFFICULTIES.map((diff) => {
              const active = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => onDifficultyChange(diff)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {diff}
                </button>
              );
            })}
          </div>

          {(searchQuery || selectedCategoryId > 0 || selectedDifficulty !== 'All' || selectedStatus !== 'all') && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange(0);
                onDifficultyChange('All');
                onStatusChange('all');
              }}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      {loading && questions.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-96 bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="lg:col-span-8 h-96 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>
      ) : questions.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-xl">
          <Search className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900">No matching questions found</h2>
          <p className="mt-1 text-sm text-slate-600">
            Try changing your search query or filters, or add a new programming question.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryChange(0);
              onDifficultyChange('All');
              onStatusChange('all');
            }}
            className="mt-5 px-4 py-2 text-sm font-medium text-blue-700 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question List Column */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto divide-y divide-slate-200">
            {questions.map((q) => {
              const selected = activeQuestion?.id === q.id;
              return (
                <div
                  key={q.id}
                  className={`flex items-start gap-3 p-4 transition-colors ${
                    selected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    disabled={togglingId === q.id}
                    onClick={() => handleToggle(q)}
                    aria-label={q.completed ? `Mark ${q.title} as incomplete` : `Mark ${q.title} as completed`}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {q.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectQuestion(q.id)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        selected ? 'text-blue-900' : 'text-slate-900'
                      }`}
                    >
                      {q.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                      <span>{q.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${difficultyTextClass(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                      {q.completed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-blue-700 font-medium">Completed</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Question Detail & Java Workspace Column */}
          {activeQuestion && (
            <article
              ref={detailRef}
              className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-6 scroll-mt-20"
            >
              {/* Top Meta & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                    <span className="font-mono tabular-nums">#{activeQuestion.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.categoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${difficultyTextClass(activeQuestion.difficulty)}`}>
                      {activeQuestion.difficulty}
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 leading-snug">
                    {activeQuestion.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEdit(activeQuestion)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeQuestion.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              {/* Inline Delete Confirmation */}
              {confirmDeleteId === activeQuestion.id && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm text-rose-900">
                    Delete <strong>{activeQuestion.title}</strong> permanently?
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleConfirmDelete}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg disabled:opacity-60 cursor-pointer"
                    >
                      {deleting ? 'Deleting...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              )}

              {/* Problem Statement */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Problem Description</h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {activeQuestion.description}
                </p>
              </div>

              {/* Sample Input & Output */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Sample Input</p>
                  <pre className="text-sm font-mono text-slate-900 whitespace-pre-wrap break-words">
                    {activeQuestion.sampleInput || '(No input)'}
                  </pre>
                </div>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Sample Output</p>
                  <pre className="text-sm font-mono text-slate-900 whitespace-pre-wrap break-words">
                    {activeQuestion.sampleOutput || '(No output)'}
                  </pre>
                </div>
              </div>

              {/* Interactive Java Practice Scratchpad */}
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="font-mono font-medium text-white">Main.java</span>
                    <span aria-hidden="true">·</span>
                    <span>Java 21</span>
                    {draftSaved && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-blue-300">Draft saved</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetDraft}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(draftCode, 'draft')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-md transition-colors cursor-pointer"
                    >
                      {copiedDraft ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedDraft ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="flex">
                  <div
                    className="select-none py-3.5 pl-3 pr-2.5 text-right font-mono text-xs sm:text-sm leading-relaxed text-slate-600 bg-slate-950 border-r border-slate-800/80 tabular-nums"
                    aria-hidden="true"
                  >
                    {Array.from({ length: lineCount }, (_, idx) => (
                      <div key={idx}>{idx + 1}</div>
                    ))}
                  </div>
                  <textarea
                    value={draftCode}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    onKeyDown={handleEditorKeyDown}
                    spellCheck={false}
                    aria-label="Java practice code editor"
                    rows={Math.max(10, Math.min(20, lineCount + 1))}
                    className="flex-1 w-full py-3.5 px-3.5 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm leading-relaxed resize-y focus:outline-none"
                  />
                </div>

                <div className="px-4 py-2 bg-slate-900/70 border-t border-slate-800 text-[11px] text-slate-400">
                  Your draft saves automatically in this browser. To compile and run Java locally, copy your code into <span className="font-mono text-slate-300">Main.java</span> and run <span className="font-mono text-slate-300">javac Main.java && java Main</span>.
                </div>
              </div>

              {/* Action Controls: Mark Complete, Hint, Solution */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={togglingId === activeQuestion.id}
                  onClick={() => handleToggle(activeQuestion)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                    activeQuestion.completed
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {activeQuestion.completed ? 'Completed' : 'Mark as Completed'}
                </button>

                {activeQuestion.hint && (
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowSolution((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="w-4 h-4 text-blue-600" />
                  {showSolution ? 'Hide Solution' : 'View Solution'}
                </button>
              </div>

              {/* Hint Panel */}
              {showHint && activeQuestion.hint && (
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 animate-fade-in">
                  <p className="text-xs font-semibold text-amber-800 mb-1">Hint</p>
                  <p className="text-sm text-amber-950 leading-relaxed">{activeQuestion.hint}</p>
                </div>
              )}

              {/* Reference Solution Panel */}
              {showSolution && (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] animate-fade-in">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200">
                    <span className="text-xs font-medium text-slate-700">Reference Solution · Main.java</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeQuestion.solution, 'solution')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                    >
                      {copiedSolution ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedSolution ? 'Copied' : 'Copy Solution'}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono text-slate-900 leading-relaxed">
                    <code>{activeQuestion.solution}</code>
                  </pre>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
