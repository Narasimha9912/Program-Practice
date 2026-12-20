import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.ts';
import { AboutView } from './components/AboutView.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { HomeView } from './components/HomeView.tsx';
import { Navbar, type PageRoute } from './components/Navbar.tsx';
import { PracticeView } from './components/PracticeView.tsx';
import { QuestionModal } from './components/QuestionModal.tsx';
import type {
  Category,
  DashboardStats,
  Difficulty,
  Question,
  QuestionFormPayload,
  User,
} from './types.ts';

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [users, setUsers] = useState<User[]>([]);
  const [activeUserId, setActiveUserId] = useState<number>(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [errorBanner, setErrorBanner] = useState('');
  const [toast, setToast] = useState('');

  // Practice Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(0);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'completed' | 'remaining'>('all');
  const [focusQuestionId, setFocusQuestionId] = useState<number | null>(null);

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? '' : current));
    }, 2600);
  }, []);

  const refreshSummary = useCallback(async (userId: number) => {
    const [cats, dashboard] = await Promise.all([
      api.getCategories(userId),
      api.getDashboard(userId),
    ]);
    setCategories(cats);
    setStats(dashboard);
  }, []);

  const refreshQuestions = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!options?.silent) {
        setLoadingQuestions(true);
      }
      try {
        const items = await api.getQuestions({
          userId: activeUserId,
          search: searchQuery,
          categoryId: selectedCategoryId,
          difficulty: selectedDifficulty,
          status: selectedStatus,
        });
        setQuestions(items);
        setErrorBanner('');
      } catch (err) {
        setErrorBanner(err instanceof Error ? err.message : 'Unable to load questions.');
      } finally {
        if (!options?.silent) {
          setLoadingQuestions(false);
        }
      }
    },
    [activeUserId, searchQuery, selectedCategoryId, selectedDifficulty, selectedStatus],
  );

  // Initial load: users, categories, dashboard
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const fetchedUsers = await api.getUsers();
        if (!mounted) return;
        setUsers(fetchedUsers);
        const storedId = Number(window.localStorage.getItem('ppp_user_id'));
        const validUser = fetchedUsers.find((u) => u.id === storedId) ?? fetchedUsers[0];
        if (validUser) {
          setActiveUserId(validUser.id);
          await refreshSummary(validUser.id);
        }
      } catch (err) {
        if (mounted) {
          setErrorBanner(err instanceof Error ? err.message : 'Failed to connect to the server.');
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshSummary]);

  // Reload questions when filters or active user change
  useEffect(() => {
    refreshQuestions();
  }, [refreshQuestions]);

  const handleUserChange = async (userId: number) => {
    setActiveUserId(userId);
    window.localStorage.setItem('ppp_user_id', String(userId));
    try {
      await refreshSummary(userId);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to switch student profile.');
    }
  };

  const handleCreateUser = async (name: string, email: string) => {
    const created = await api.createUser(name, email);
    setUsers((prev) => [...prev, created]);
    await handleUserChange(created.id);
    showToast(`Switched to ${created.name}`);
  };

  const handleToggleComplete = async (question: Question) => {
    // Optimistically update UI immediately so toggles feel instant
    setQuestions((prev) =>
      prev.map((q) => (q.id === question.id ? { ...q, completed: !q.completed } : q)),
    );
    try {
      const result = await api.toggleProgress(activeUserId, question.id);
      await Promise.all([refreshSummary(activeUserId), refreshQuestions({ silent: true })]);
      showToast(result.completed ? 'Marked as completed' : 'Marked as remaining');
    } catch (err) {
      await refreshQuestions({ silent: true });
      setErrorBanner(err instanceof Error ? err.message : 'Unable to update progress.');
    }
  };

  const handleSaveQuestion = async (payload: QuestionFormPayload, editId: number | null) => {
    if (editId) {
      await api.updateQuestion(editId, payload, activeUserId);
      showToast('Question updated');
    } else {
      const created = await api.createQuestion(payload, activeUserId);
      setFocusQuestionId(created.id);
      showToast('New question created');
    }
    await Promise.all([refreshSummary(activeUserId), refreshQuestions({ silent: true })]);
  };

  const handleDeleteQuestion = async (id: number) => {
    try {
      await api.deleteQuestion(id);
      if (focusQuestionId === id) setFocusQuestionId(null);
      await Promise.all([refreshSummary(activeUserId), refreshQuestions({ silent: true })]);
      showToast('Question deleted');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to delete question.');
    }
  };

  const handleResetProgress = async () => {
    try {
      await api.resetProgress(activeUserId);
      await Promise.all([refreshSummary(activeUserId), refreshQuestions({ silent: true })]);
      showToast('Progress cleared');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to reset progress.');
    }
  };

  const handleInitialQuestionConsumed = useCallback(() => {
    setFocusQuestionId(null);
  }, []);

  const navigateToCategory = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
    setSelectedDifficulty('All');
    setSelectedStatus('all');
    setSearchQuery('');
    setFocusQuestionId(null);
    setActivePage('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToQuestion = (questionId: number) => {
    setSelectedCategoryId(0);
    setSelectedDifficulty('All');
    setSelectedStatus('all');
    setSearchQuery('');
    setFocusQuestionId(questionId);
    setActivePage('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: PageRoute) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onStartPracticing={() => handleNavigate('practice')}
      />

      {errorBanner && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-center justify-between gap-4">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="text-xs font-medium underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            categories={categories}
            stats={stats}
            onStartPracticing={() => handleNavigate('practice')}
            onSelectCategory={navigateToCategory}
            onOpenDashboard={() => handleNavigate('dashboard')}
          />
        )}

        {activePage === 'practice' && (
          <PracticeView
            categories={categories}
            questions={questions}
            loading={loadingQuestions}
            searchQuery={searchQuery}
            selectedCategoryId={selectedCategoryId}
            selectedDifficulty={selectedDifficulty}
            selectedStatus={selectedStatus}
            onSearchChange={setSearchQuery}
            onCategoryChange={setSelectedCategoryId}
            onDifficultyChange={setSelectedDifficulty}
            onStatusChange={setSelectedStatus}
            onToggleComplete={handleToggleComplete}
            onOpenCreate={() => {
              setEditingQuestion(null);
              setModalOpen(true);
            }}
            onOpenEdit={(q) => {
              setEditingQuestion(q);
              setModalOpen(true);
            }}
            onDeleteQuestion={handleDeleteQuestion}
            initialQuestionId={focusQuestionId}
            onInitialQuestionConsumed={handleInitialQuestionConsumed}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardView
            stats={stats}
            users={users}
            activeUserId={activeUserId}
            onUserChange={handleUserChange}
            onCreateUser={handleCreateUser}
            onResetProgress={handleResetProgress}
            onOpenCategory={navigateToCategory}
            onOpenQuestion={navigateToQuestion}
          />
        )}

        {activePage === 'about' && <AboutView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>Programming Practice Platform · Built for Java learners</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('practice')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('about')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              About
            </button>
          </div>
        </div>
      </footer>

      <QuestionModal
        isOpen={modalOpen}
        categories={categories}
        editingQuestion={editingQuestion}
        defaultCategoryId={selectedCategoryId}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveQuestion}
      />

      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium shadow-lg animate-fade-in"
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
