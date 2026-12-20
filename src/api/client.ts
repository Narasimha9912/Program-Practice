import type {
  Category,
  DashboardStats,
  Difficulty,
  Question,
  QuestionFormPayload,
  User,
} from '../types.ts';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Request failed. Please try again.');
  }
  return data as T;
}

export const api = {
  getUsers(): Promise<User[]> {
    return request<User[]>('/api/users');
  },

  createUser(name: string, email: string): Promise<User> {
    return request<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name, email }),
    });
  },

  getCategories(userId: number): Promise<Category[]> {
    return request<Category[]>(`/api/categories?userId=${encodeURIComponent(userId)}`);
  },

  getQuestions(params: {
    userId: number;
    search?: string;
    categoryId?: number;
    difficulty?: Difficulty | 'All';
    status?: 'all' | 'completed' | 'remaining';
  }): Promise<Question[]> {
    const query = new URLSearchParams();
    query.set('userId', String(params.userId));
    if (params.search?.trim()) query.set('search', params.search.trim());
    if (params.categoryId && params.categoryId > 0) query.set('categoryId', String(params.categoryId));
    if (params.difficulty && params.difficulty !== 'All') query.set('difficulty', params.difficulty);
    if (params.status && params.status !== 'all') query.set('status', params.status);
    return request<Question[]>(`/api/questions?${query.toString()}`);
  },

  createQuestion(payload: QuestionFormPayload, userId: number): Promise<Question> {
    return request<Question>(`/api/questions?userId=${encodeURIComponent(userId)}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateQuestion(id: number, payload: QuestionFormPayload, userId: number): Promise<Question> {
    return request<Question>(`/api/questions/${id}?userId=${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteQuestion(id: number): Promise<{ deleted: boolean; id: number }> {
    return request<{ deleted: boolean; id: number }>(`/api/questions/${id}`, {
      method: 'DELETE',
    });
  },

  toggleProgress(
    userId: number,
    questionId: number,
    completed?: boolean,
  ): Promise<{ userId: number; questionId: number; completed: boolean; completedAt: string | null }> {
    return request('/api/progress/toggle', {
      method: 'POST',
      body: JSON.stringify({ userId, questionId, completed }),
    });
  },

  getDashboard(userId: number): Promise<DashboardStats> {
    return request<DashboardStats>(`/api/dashboard?userId=${encodeURIComponent(userId)}`);
  },

  resetProgress(userId: number): Promise<{ reset: boolean; userId: number }> {
    return request('/api/reset-progress', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },
};
