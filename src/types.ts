export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Category {
  id: number;
  name: string;
  description: string;
  displayOrder: number;
  totalQuestions?: number;
  completedQuestions?: number;
}

export interface Question {
  id: number;
  categoryId: number;
  categoryName?: string;
  title: string;
  difficulty: Difficulty;
  description: string;
  sampleInput: string;
  sampleOutput: string;
  hint: string;
  solution: string;
  completed?: boolean;
  completedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface ProgressRecord {
  id: number;
  userId: number;
  questionId: number;
  completed: boolean;
  completedAt: string;
}

export interface DashboardStats {
  userId: number;
  userName: string;
  totalQuestions: number;
  completedQuestions: number;
  remainingQuestions: number;
  progressPercentage: number;
  byDifficulty: {
    difficulty: Difficulty;
    total: number;
    completed: number;
  }[];
  byCategory: Category[];
  recentCompletions: {
    questionId: number;
    title: string;
    categoryName: string;
    difficulty: Difficulty;
    completedAt: string;
  }[];
}

export interface QuestionFormPayload {
  categoryId: number;
  title: string;
  difficulty: Difficulty;
  description: string;
  sampleInput: string;
  sampleOutput: string;
  hint: string;
  solution: string;
}
