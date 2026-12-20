import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { SEED_CATEGORIES, SEED_QUESTIONS, SEED_USERS } from './src/data/seedData.ts';
import type { Category, Difficulty, ProgressRecord, Question, User } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'programming_practice.json');
const PORT = Number(process.env.PORT) || 3000;

interface DatabaseState {
  nextQuestionId: number;
  nextUserId: number;
  nextProgressId: number;
  categories: Category[];
  questions: Question[];
  users: User[];
  progress: ProgressRecord[];
}

function createInitialDb(): DatabaseState {
  const now = new Date().toISOString();
  return {
    nextQuestionId: SEED_QUESTIONS.length + 1,
    nextUserId: SEED_USERS.length + 1,
    nextProgressId: 5,
    categories: SEED_CATEGORIES.map((c) => ({ ...c })),
    questions: SEED_QUESTIONS.map((q) => ({ ...q, createdAt: now, updatedAt: now })),
    users: SEED_USERS.map((u) => ({ ...u })),
    progress: [
      { id: 1, userId: 1, questionId: 1, completed: true, completedAt: '2026-12-16T10:15:00.000Z' },
      { id: 2, userId: 1, questionId: 5, completed: true, completedAt: '2026-12-17T14:22:00.000Z' },
      { id: 3, userId: 1, questionId: 9, completed: true, completedAt: '2026-12-18T11:40:00.000Z' },
      { id: 4, userId: 1, questionId: 13, completed: true, completedAt: '2026-12-19T08:05:00.000Z' },
    ],
  };
}

function loadDb(): DatabaseState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const initial = createInitialDb();
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseState;
  } catch (err) {
    console.error('Failed to load database file, using fresh seed:', err);
    return createInitialDb();
  }
}

function saveDb(db: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

let db = loadDb();

const VALID_DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

function validateQuestionBody(body: Record<string, unknown>, isUpdate = false) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const sampleInput = typeof body.sampleInput === 'string' ? body.sampleInput : '';
  const sampleOutput = typeof body.sampleOutput === 'string' ? body.sampleOutput : '';
  const hint = typeof body.hint === 'string' ? body.hint.trim() : '';
  const solution = typeof body.solution === 'string' ? body.solution.trim() : '';
  const categoryId = Number(body.categoryId);
  const difficulty = body.difficulty as Difficulty;

  if (!isUpdate || body.title !== undefined) {
    if (!title || title.length < 3 || title.length > 180) {
      return { error: 'Title must be between 3 and 180 characters.' };
    }
  }
  if (!isUpdate || body.categoryId !== undefined) {
    if (!Number.isInteger(categoryId) || !db.categories.some((c) => c.id === categoryId)) {
      return { error: 'Please select a valid programming category.' };
    }
  }
  if (!isUpdate || body.difficulty !== undefined) {
    if (!VALID_DIFFICULTIES.includes(difficulty)) {
      return { error: 'Difficulty must be Easy, Medium, or Hard.' };
    }
  }
  if (!isUpdate || body.description !== undefined) {
    if (!description || description.length < 10) {
      return { error: 'Description must be at least 10 characters.' };
    }
  }
  if (!isUpdate || body.solution !== undefined) {
    if (!solution || solution.length < 10) {
      return { error: 'Please provide a valid Java solution.' };
    }
  }

  return {
    data: { categoryId, title, difficulty, description, sampleInput, sampleOutput, hint, solution },
  };
}

function getActiveUserId(raw: unknown): number {
  const parsed = Number(raw);
  if (Number.isInteger(parsed) && db.users.some((u) => u.id === parsed)) {
    return parsed;
  }
  return db.users[0]?.id ?? 1;
}

function enrichQuestion(question: Question, userId: number): Question {
  const cat = db.categories.find((c) => c.id === question.categoryId);
  const prog = db.progress.find((p) => p.userId === userId && p.questionId === question.id && p.completed);
  return {
    ...question,
    categoryName: cat?.name ?? 'Uncategorized',
    completed: Boolean(prog),
    completedAt: prog?.completedAt ?? null,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Users API
  app.get('/api/users', (_req, res) => {
    res.json(db.users);
  });

  app.post('/api/users', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!name || name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Student name must be between 2 and 80 characters.' });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const existing = db.users.find((u) => u.email.toLowerCase() === email);
    if (existing) {
      res.status(409).json({ error: 'A student profile with this email already exists.' });
      return;
    }
    const user: User = {
      id: db.nextUserId++,
      name,
      email,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    saveDb(db);
    res.status(201).json(user);
  });

  // Categories API
  app.get('/api/categories', (req, res) => {
    const userId = getActiveUserId(req.query.userId);
    const completedSet = new Set(
      db.progress.filter((p) => p.userId === userId && p.completed).map((p) => p.questionId),
    );
    const result = [...db.categories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => {
        const qs = db.questions.filter((q) => q.categoryId === cat.id);
        const completed = qs.filter((q) => completedSet.has(q.id)).length;
        return {
          ...cat,
          totalQuestions: qs.length,
          completedQuestions: completed,
        };
      });
    res.json(result);
  });

  // Questions CRUD API
  app.get('/api/questions', (req, res) => {
    const userId = getActiveUserId(req.query.userId);
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const categoryIdRaw = req.query.categoryId ? Number(req.query.categoryId) : 0;
    const difficulty = typeof req.query.difficulty === 'string' ? req.query.difficulty.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : 'all';

    let items = db.questions.map((q) => enrichQuestion(q, userId));

    if (categoryIdRaw > 0) {
      items = items.filter((q) => q.categoryId === categoryIdRaw);
    }
    if (difficulty && difficulty !== 'All') {
      items = items.filter((q) => q.difficulty.toLowerCase() === difficulty.toLowerCase());
    }
    if (status === 'completed') {
      items = items.filter((q) => q.completed);
    } else if (status === 'remaining') {
      items = items.filter((q) => !q.completed);
    }
    if (search) {
      items = items.filter(
        (q) =>
          q.title.toLowerCase().includes(search) ||
          q.description.toLowerCase().includes(search) ||
          (q.categoryName ?? '').toLowerCase().includes(search),
      );
    }

    items.sort((a, b) => a.categoryId - b.categoryId || a.id - b.id);
    res.json(items);
  });

  app.get('/api/questions/:id', (req, res) => {
    const id = Number(req.params.id);
    const userId = getActiveUserId(req.query.userId);
    const found = db.questions.find((q) => q.id === id);
    if (!found) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    res.json(enrichQuestion(found, userId));
  });

  app.post('/api/questions', (req, res) => {
    const validation = validateQuestionBody(req.body ?? {}, false);
    if ('error' in validation) {
      res.status(400).json({ error: validation.error });
      return;
    }
    const now = new Date().toISOString();
    const created: Question = {
      id: db.nextQuestionId++,
      ...validation.data,
      createdAt: now,
      updatedAt: now,
    };
    db.questions.push(created);
    saveDb(db);
    const userId = getActiveUserId(req.query.userId ?? req.body?.userId);
    res.status(201).json(enrichQuestion(created, userId));
  });

  app.put('/api/questions/:id', (req, res) => {
    const id = Number(req.params.id);
    const idx = db.questions.findIndex((q) => q.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    const validation = validateQuestionBody(req.body ?? {}, false);
    if ('error' in validation) {
      res.status(400).json({ error: validation.error });
      return;
    }
    const updated: Question = {
      ...db.questions[idx],
      ...validation.data,
      updatedAt: new Date().toISOString(),
    };
    db.questions[idx] = updated;
    saveDb(db);
    const userId = getActiveUserId(req.query.userId ?? req.body?.userId);
    res.json(enrichQuestion(updated, userId));
  });

  app.delete('/api/questions/:id', (req, res) => {
    const id = Number(req.params.id);
    const exists = db.questions.some((q) => q.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }
    db.questions = db.questions.filter((q) => q.id !== id);
    db.progress = db.progress.filter((p) => p.questionId !== id);
    saveDb(db);
    res.json({ deleted: true, id });
  });

  // Progress toggle API
  app.post('/api/progress/toggle', (req, res) => {
    const userId = getActiveUserId(req.body?.userId);
    const questionId = Number(req.body?.questionId);
    const question = db.questions.find((q) => q.id === questionId);
    if (!question) {
      res.status(404).json({ error: 'Question not found.' });
      return;
    }

    const existing = db.progress.find((p) => p.userId === userId && p.questionId === questionId);
    let completed = true;
    const now = new Date().toISOString();

    if (existing) {
      existing.completed = typeof req.body?.completed === 'boolean' ? req.body.completed : !existing.completed;
      existing.completedAt = now;
      completed = existing.completed;
    } else {
      completed = typeof req.body?.completed === 'boolean' ? req.body.completed : true;
      db.progress.push({
        id: db.nextProgressId++,
        userId,
        questionId,
        completed,
        completedAt: now,
      });
    }

    saveDb(db);
    res.json({ userId, questionId, completed, completedAt: completed ? now : null });
  });

  // Dashboard Stats API
  app.get('/api/dashboard', (req, res) => {
    const userId = getActiveUserId(req.query.userId);
    const user = db.users.find((u) => u.id === userId) ?? db.users[0];
    const completedRecords = db.progress.filter((p) => p.userId === userId && p.completed);
    const completedSet = new Set(completedRecords.map((p) => p.questionId));

    const totalQuestions = db.questions.length;
    const completedQuestions = db.questions.filter((q) => completedSet.has(q.id)).length;
    const remainingQuestions = Math.max(0, totalQuestions - completedQuestions);
    const progressPercentage = totalQuestions === 0 ? 0 : Math.round((completedQuestions / totalQuestions) * 100);

    const byDifficulty = VALID_DIFFICULTIES.map((difficulty) => {
      const group = db.questions.filter((q) => q.difficulty === difficulty);
      return {
        difficulty,
        total: group.length,
        completed: group.filter((q) => completedSet.has(q.id)).length,
      };
    });

    const byCategory = [...db.categories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((cat) => {
        const group = db.questions.filter((q) => q.categoryId === cat.id);
        return {
          ...cat,
          totalQuestions: group.length,
          completedQuestions: group.filter((q) => completedSet.has(q.id)).length,
        };
      });

    const recentCompletions = completedRecords
      .map((record) => {
        const q = db.questions.find((item) => item.id === record.questionId);
        if (!q) return null;
        const cat = db.categories.find((c) => c.id === q.categoryId);
        return {
          questionId: q.id,
          title: q.title,
          categoryName: cat?.name ?? 'Uncategorized',
          difficulty: q.difficulty,
          completedAt: record.completedAt,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())
      .slice(0, 6);

    res.json({
      userId: user.id,
      userName: user.name,
      totalQuestions,
      completedQuestions,
      remainingQuestions,
      progressPercentage,
      byDifficulty,
      byCategory,
      recentCompletions,
    });
  });

  // Reset API (optional utility for students practicing fresh)
  app.post('/api/reset-progress', (req, res) => {
    const userId = getActiveUserId(req.body?.userId);
    db.progress = db.progress.filter((p) => p.userId !== userId);
    saveDb(db);
    res.json({ reset: true, userId });
  });

  // Vite middleware in dev, static dist in production
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Programming Practice Platform server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
