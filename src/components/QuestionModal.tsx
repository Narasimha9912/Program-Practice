import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Category, Difficulty, Question, QuestionFormPayload } from '../types.ts';

interface QuestionModalProps {
  isOpen: boolean;
  categories: Category[];
  editingQuestion: Question | null;
  defaultCategoryId?: number;
  onClose: () => void;
  onSave: (payload: QuestionFormPayload, editId: number | null) => Promise<void>;
}

const DEFAULT_SOLUTION = `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your Java solution here
        sc.close();
    }
}`;

export function QuestionModal({
  isOpen,
  categories,
  editingQuestion,
  defaultCategoryId,
  onClose,
  onSave,
}: QuestionModalProps) {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [description, setDescription] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [sampleOutput, setSampleOutput] = useState('');
  const [hint, setHint] = useState('');
  const [solution, setSolution] = useState(DEFAULT_SOLUTION);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingQuestion) {
      setTitle(editingQuestion.title);
      setCategoryId(editingQuestion.categoryId);
      setDifficulty(editingQuestion.difficulty);
      setDescription(editingQuestion.description);
      setSampleInput(editingQuestion.sampleInput);
      setSampleOutput(editingQuestion.sampleOutput);
      setHint(editingQuestion.hint);
      setSolution(editingQuestion.solution);
    } else {
      setTitle('');
      setCategoryId(defaultCategoryId && defaultCategoryId > 0 ? defaultCategoryId : categories[0]?.id ?? 1);
      setDifficulty('Easy');
      setDescription('');
      setSampleInput('');
      setSampleOutput('');
      setHint('');
      setSolution(DEFAULT_SOLUTION);
    }
  }, [isOpen, editingQuestion, defaultCategoryId, categories]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3) {
      setError('Please enter a title of at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please provide a clear problem description (at least 10 characters).');
      return;
    }
    if (solution.trim().length < 10) {
      setError('Please include a Java solution.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          categoryId,
          title: title.trim(),
          difficulty,
          description: description.trim(),
          sampleInput,
          sampleOutput,
          hint: hint.trim(),
          solution: solution.trim(),
        },
        editingQuestion?.id ?? null,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save question.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="question-modal-title" className="text-lg font-semibold text-slate-900">
            {editingQuestion ? 'Edit Question' : 'Add New Question'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5 space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="q-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              Question Title
            </label>
            <input
              id="q-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Check Prime Number"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="q-category" className="block text-xs font-medium text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="q-category"
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="q-difficulty" className="block text-xs font-medium text-slate-700 mb-1.5">
                Difficulty
              </label>
              <select
                id="q-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="q-desc" className="block text-xs font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="q-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the problem statement clearly..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="q-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Sample Input
              </label>
              <textarea
                id="q-input"
                rows={2}
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                placeholder="Example input..."
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="q-output" className="block text-xs font-medium text-slate-700 mb-1.5">
                Sample Output
              </label>
              <textarea
                id="q-output"
                rows={2}
                value={sampleOutput}
                onChange={(e) => setSampleOutput(e.target.value)}
                placeholder="Expected output..."
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="q-hint" className="block text-xs font-medium text-slate-700 mb-1.5">
              Hint
            </label>
            <input
              id="q-hint"
              type="text"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="A brief nudge toward the solution..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="q-solution" className="block text-xs font-medium text-slate-700 mb-1.5">
              Java 21 Solution
            </label>
            <textarea
              id="q-solution"
              rows={8}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-mono leading-relaxed rounded-lg border border-slate-300 bg-slate-950 text-slate-100 focus:border-blue-600 focus:outline-none"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Saving...' : editingQuestion ? 'Save Changes' : 'Create Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
