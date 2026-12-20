import { Layers } from 'lucide-react';
import { useState } from 'react';

type AboutTab = 'overview' | 'api' | 'database' | 'setup';

const ABOUT_IMAGE = '/src/assets/images/about_architecture_layers_1797752577036.jpg';

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/categories', description: 'List all 9 categories with question and solved counts' },
  { method: 'GET', path: '/api/questions', description: 'Filter questions by search, categoryId, difficulty, and status' },
  { method: 'GET', path: '/api/questions/:id', description: 'Fetch full question details with completion status' },
  { method: 'POST', path: '/api/questions', description: 'Create a new programming question in the database' },
  { method: 'PUT', path: '/api/questions/:id', description: 'Update an existing programming question' },
  { method: 'DELETE', path: '/api/questions/:id', description: 'Delete a question and associated progress records' },
  { method: 'POST', path: '/api/progress/toggle', description: 'Mark or unmark a question as completed for a student' },
  { method: 'GET', path: '/api/dashboard', description: 'Return totals, remaining count, percentage, and breakdowns' },
];

const SCHEMA_TABLES = [
  {
    name: 'categories',
    columns: 'id (PK), name (UNIQUE), description, display_order',
    purpose: 'Stores the 9 core Java practice topics.',
  },
  {
    name: 'questions',
    columns: 'id (PK), category_id (FK), title, difficulty, description, sample_input, sample_output, hint, solution, created_at, updated_at',
    purpose: 'Stores programming questions, sample I/O, hints, and Java 21 solutions.',
  },
  {
    name: 'users',
    columns: 'id (PK), name, email (UNIQUE), created_at',
    purpose: 'Stores student profiles for independent progress tracking.',
  },
  {
    name: 'progress',
    columns: 'id (PK), user_id (FK), question_id (FK), completed, completed_at',
    purpose: 'Tracks completed questions per student with a unique (user_id, question_id) key.',
  },
];

export function AboutView() {
  const [tab, setTab] = useState<AboutTab>('overview');
  const [imgError, setImgError] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* Intro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            About This Project
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
            Programming Practice Platform is a beginner-friendly, portfolio-ready web application
            designed to help students build confidence in Java programming through structured
            practice, instant hints, clean reference solutions, and progress analytics.
          </p>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-2xl">
            The repository ships with a complete three-layer Java 21 + Spring Boot + JDBC + MySQL
            project inside <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">backend/</code>,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">database/</code>, and{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">frontend/</code> alongside
            this interactive live web preview.
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="h-56 sm:h-64 lg:h-full rounded-2xl overflow-hidden border border-slate-200 bg-white">
            {!imgError ? (
              <img
                src={ABOUT_IMAGE}
                alt="Isometric three-layer architecture diagram representing frontend, backend API, and database"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 p-6">
                <Layers className="w-10 h-10 text-blue-600 mb-2" />
                <p className="text-sm font-medium text-slate-700">Frontend · Spring Boot · MySQL</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabbed Documentation Section */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-200 bg-[#F8FAFC]">
          {(
            [
              { id: 'overview', label: 'Architecture & Stack' },
              { id: 'api', label: 'REST APIs' },
              { id: 'database', label: 'MySQL Schema' },
              { id: 'setup', label: 'VS Code Setup' },
            ] as { id: AboutTab; label: string }[]
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200/70'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="p-6 sm:p-8">
          {tab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Frontend Layer</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Responsive blue-and-white interface built with clean HTML, CSS, and JavaScript
                  (<code className="font-mono text-xs">frontend/</code>) consuming REST APIs over
                  fetch. Includes Home, Practice, Dashboard, and About views.
                </p>
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Java Backend Layer</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Java 21 Spring Boot application built with Maven (<code className="font-mono text-xs">backend/</code>),
                  organized cleanly into <code className="font-mono text-xs">controller</code>,{' '}
                  <code className="font-mono text-xs">service</code>,{' '}
                  <code className="font-mono text-xs">dao</code>, and{' '}
                  <code className="font-mono text-xs">model</code> packages using JDBC.
                </p>
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">Database Layer</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  MySQL database named <code className="font-mono text-xs">programming_practice</code>{' '}
                  defined in <code className="font-mono text-xs">database/programming_practice.sql</code>{' '}
                  with foreign keys, constraints, all 9 categories, and 36 seeded Java questions.
                </p>
              </div>
            </div>
          )}

          {tab === 'api' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3 pr-4">Method</th>
                    <th className="py-3 pr-4">Endpoint</th>
                    <th className="py-3">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {API_ENDPOINTS.map((ep) => (
                    <tr key={`${ep.method}-${ep.path}`}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-blue-700 whitespace-nowrap">
                        {ep.method}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-900 whitespace-nowrap">
                        {ep.path}
                      </td>
                      <td className="py-3 text-slate-600">{ep.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'database' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Database name: <code className="font-mono font-semibold text-slate-900">programming_practice</code>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SCHEMA_TABLES.map((tbl) => (
                  <div key={tbl.name} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                    <h3 className="text-sm font-mono font-semibold text-blue-700">{tbl.name}</h3>
                    <p className="mt-1.5 text-xs font-mono text-slate-700 leading-relaxed">
                      {tbl.columns}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">{tbl.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'setup' && (
            <div className="space-y-5 text-sm text-slate-700">
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">1. Install Prerequisites</h2>
                <p>Install Java 21 (JDK), Apache Maven, MySQL Server 8+, and VS Code with Extension Pack for Java and Spring Boot Extension Pack.</p>
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">2. Create the MySQL Database</h2>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                  mysql -u root -p &lt; database/programming_practice.sql
                </pre>
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">3. Configure Database Credentials</h2>
                <p>
                  Update <code className="font-mono text-xs">backend/src/main/resources/application.properties</code> with
                  your MySQL username and password.
                </p>
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">4. Start the Spring Boot Backend</h2>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                  cd backend{'\n'}mvn spring-boot:run
                </pre>
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 mb-1">5. Open the Frontend</h2>
                <p>
                  Open <code className="font-mono text-xs">frontend/index.html</code> using the VS Code Live Server
                  extension (runs on port 5500 and connects to <code className="font-mono text-xs">http://localhost:8080/api</code>).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
