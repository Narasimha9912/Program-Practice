// Connects to the Java 21 Spring Boot backend running on port 8080
const API_BASE = 'http://localhost:8080/api';
const USER_ID = 1;

const state = {
  categories: [],
  questions: [],
  selectedQuestionId: null,
  showHint: false,
  showSolution: false,
};

function showError(message) {
  const banner = document.getElementById('error-banner');
  if (!message) {
    banner.classList.add('hidden');
    banner.textContent = '';
    return;
  }
  banner.textContent = message;
  banner.classList.remove('hidden');
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function switchPage(page) {
  document.querySelectorAll('.view').forEach((v) => v.classList.add('hidden'));
  document.getElementById(`view-${page}`).classList.remove('hidden');
  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.page === page);
  });
  if (page === 'home') loadHome();
  if (page === 'practice') loadQuestions();
  if (page === 'dashboard') loadDashboard();
}

async function loadCategories() {
  state.categories = await apiFetch(`/categories?userId=${USER_ID}`);
  const filterSelect = document.getElementById('category-filter');
  const formSelect = document.getElementById('form-category');
  const prevFilter = filterSelect.value;

  filterSelect.innerHTML =
    '<option value="0">All Categories</option>' +
    state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  filterSelect.value = prevFilter || '0';

  formSelect.innerHTML = state.categories
    .map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`)
    .join('');
}

async function loadHome() {
  try {
    showError('');
    await loadCategories();
    const container = document.getElementById('home-categories');
    container.innerHTML = state.categories
      .map((c) => {
        const pct = c.totalQuestions ? Math.round((c.completedQuestions / c.totalQuestions) * 100) : 0;
        return `
          <button class="category-card" onclick="openCategory(${c.id})">
            <div class="category-meta">
              <span class="mono">${String(c.displayOrder).padStart(2, '0')}</span>
              <span>${c.completedQuestions} / ${c.totalQuestions} solved</span>
            </div>
            <h3>${escapeHtml(c.name)}</h3>
            <p class="muted">${escapeHtml(c.description)}</p>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </button>`;
      })
      .join('');
  } catch (err) {
    showError(`Could not reach Java backend at ${API_BASE}. Make sure Spring Boot is running. (${err.message})`);
  }
}

window.openCategory = (categoryId) => {
  document.getElementById('category-filter').value = String(categoryId);
  switchPage('practice');
};

async function loadQuestions() {
  try {
    showError('');
    if (state.categories.length === 0) await loadCategories();

    const params = new URLSearchParams({
      userId: String(USER_ID),
      search: document.getElementById('search-input').value.trim(),
      categoryId: document.getElementById('category-filter').value,
      difficulty: document.getElementById('difficulty-filter').value,
      status: document.getElementById('status-filter').value,
    });

    state.questions = await apiFetch(`/questions?${params.toString()}`);
    document.getElementById('practice-count').textContent = `Showing ${state.questions.length} Java problems`;

    if (!state.questions.some((q) => q.id === state.selectedQuestionId)) {
      state.selectedQuestionId = state.questions[0]?.id ?? null;
      state.showHint = false;
      state.showSolution = false;
    }

    renderQuestionList();
    renderQuestionDetail();
  } catch (err) {
    showError(err.message);
  }
}

function renderQuestionList() {
  const list = document.getElementById('question-list');
  if (state.questions.length === 0) {
    list.innerHTML = '<div class="question-item"><p>No matching questions found.</p></div>';
    return;
  }
  list.innerHTML = state.questions
    .map(
      (q) => `
      <div class="question-item ${q.id === state.selectedQuestionId ? 'selected' : ''}" onclick="selectQuestion(${q.id})">
        <h4>${q.completed ? '✓ ' : ''}${escapeHtml(q.title)}</h4>
        <p>${escapeHtml(q.categoryName)} · ${escapeHtml(q.difficulty)}${q.completed ? ' · Completed' : ''}</p>
      </div>`,
    )
    .join('');
}

window.selectQuestion = (id) => {
  state.selectedQuestionId = id;
  state.showHint = false;
  state.showSolution = false;
  renderQuestionList();
  renderQuestionDetail();
};

function renderQuestionDetail() {
  const container = document.getElementById('question-detail');
  const q = state.questions.find((item) => item.id === state.selectedQuestionId);
  if (!q) {
    container.innerHTML = '<p class="muted">Select a question from the list to view details.</p>';
    return;
  }

  container.innerHTML = `
    <p class="muted">#${q.id} · ${escapeHtml(q.categoryName)} · ${escapeHtml(q.difficulty)}</p>
    <h2 style="margin-top:6px;">${escapeHtml(q.title)}</h2>
    <p style="margin-top:12px;">${escapeHtml(q.description)}</p>
    <div class="io-grid">
      <div class="io-box"><strong class="muted">Sample Input</strong><pre>${escapeHtml(q.sampleInput || '(None)')}</pre></div>
      <div class="io-box"><strong class="muted">Sample Output</strong><pre>${escapeHtml(q.sampleOutput || '(None)')}</pre></div>
    </div>
    <div class="detail-actions">
      <button class="btn btn-primary" onclick="toggleComplete(${q.id})">${q.completed ? 'Completed ✓' : 'Mark as Completed'}</button>
      <button class="btn btn-outline" onclick="toggleHint()">${state.showHint ? 'Hide Hint' : 'Show Hint'}</button>
      <button class="btn btn-outline" onclick="toggleSolution()">${state.showSolution ? 'Hide Solution' : 'View Solution'}</button>
      <button class="btn btn-outline" onclick="openEdit(${q.id})">Edit</button>
      <button class="btn btn-danger" onclick="deleteQuestion(${q.id})">Delete</button>
    </div>
    ${state.showHint && q.hint ? `<div class="hint-box"><strong>Hint:</strong> ${escapeHtml(q.hint)}</div>` : ''}
    ${state.showSolution ? `<pre class="code-box"><code>${escapeHtml(q.solution)}</code></pre>` : ''}
  `;
}

window.toggleHint = () => { state.showHint = !state.showHint; renderQuestionDetail(); };
window.toggleSolution = () => { state.showSolution = !state.showSolution; renderQuestionDetail(); };

window.toggleComplete = async (id) => {
  await apiFetch('/progress/toggle', {
    method: 'POST',
    body: JSON.stringify({ userId: USER_ID, questionId: id }),
  });
  await loadQuestions();
};

window.deleteQuestion = async (id) => {
  await apiFetch(`/questions/${id}`, { method: 'DELETE' });
  state.selectedQuestionId = null;
  await loadQuestions();
};

window.openEdit = (id) => {
  const q = state.questions.find((item) => item.id === id);
  if (!q) return;
  document.getElementById('modal-title').textContent = 'Edit Question';
  document.getElementById('form-id').value = String(q.id);
  document.getElementById('form-title').value = q.title;
  document.getElementById('form-category').value = String(q.categoryId);
  document.getElementById('form-difficulty').value = q.difficulty;
  document.getElementById('form-description').value = q.description;
  document.getElementById('form-input').value = q.sampleInput || '';
  document.getElementById('form-output').value = q.sampleOutput || '';
  document.getElementById('form-hint').value = q.hint || '';
  document.getElementById('form-solution').value = q.solution;
  document.getElementById('question-modal').classList.remove('hidden');
};

function openCreate() {
  document.getElementById('modal-title').textContent = 'Add Question';
  document.getElementById('question-form').reset();
  document.getElementById('form-id').value = '';
  document.getElementById('question-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('question-modal').classList.add('hidden');
}

async function loadDashboard() {
  try {
    showError('');
    const stats = await apiFetch(`/dashboard?userId=${USER_ID}`);
    document.getElementById('dashboard-kpis').innerHTML = `
      <div class="kpi-card"><div class="label">Total Questions</div><div class="value">${stats.totalQuestions}</div></div>
      <div class="kpi-card"><div class="label">Completed</div><div class="value" style="color:var(--primary-dark)">${stats.completedQuestions}</div></div>
      <div class="kpi-card"><div class="label">Remaining</div><div class="value">${stats.remainingQuestions}</div></div>
      <div class="kpi-card"><div class="label">Progress</div><div class="value">${stats.progressPercentage}%</div></div>
    `;

    document.getElementById('dashboard-categories').innerHTML = stats.byCategory
      .map((c) => {
        const pct = c.totalQuestions ? Math.round((c.completedQuestions / c.totalQuestions) * 100) : 0;
        return `
          <div class="progress-row">
            <div class="category-meta">
              <strong>${escapeHtml(c.name)}</strong>
              <span>${c.completedQuestions} / ${c.totalQuestions} (${pct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>`;
      })
      .join('');
  } catch (err) {
    showError(err.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-page]').forEach((el) => {
    el.addEventListener('click', () => switchPage(el.dataset.page));
  });

  ['search-input', 'category-filter', 'difficulty-filter', 'status-filter'].forEach((id) => {
    document.getElementById(id).addEventListener('input', loadQuestions);
    document.getElementById(id).addEventListener('change', loadQuestions);
  });

  document.getElementById('btn-open-create').addEventListener('click', openCreate);
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);
  document.getElementById('btn-reset-progress').addEventListener('click', async () => {
    await apiFetch('/reset-progress', {
      method: 'POST',
      body: JSON.stringify({ userId: USER_ID }),
    });
    await loadDashboard();
  });

  document.getElementById('question-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('form-id').value;
    const payload = {
      title: document.getElementById('form-title').value.trim(),
      categoryId: Number(document.getElementById('form-category').value),
      difficulty: document.getElementById('form-difficulty').value,
      description: document.getElementById('form-description').value.trim(),
      sampleInput: document.getElementById('form-input').value,
      sampleOutput: document.getElementById('form-output').value,
      hint: document.getElementById('form-hint').value.trim(),
      solution: document.getElementById('form-solution').value.trim(),
    };
    if (id) {
      await apiFetch(`/questions/${id}?userId=${USER_ID}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      const created = await apiFetch(`/questions?userId=${USER_ID}`, { method: 'POST', body: JSON.stringify(payload) });
      state.selectedQuestionId = created.id;
    }
    closeModal();
    await loadQuestions();
  });

  loadHome();
});
