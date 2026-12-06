// AI Smart Learning System - Client Application

let currentSession = null;
let currentAttendee = null;
let sessionQuestions = [];
let activeQuestionIndex = 0;
let userAnswers = {};
let timerInterval = null;
let remainingSeconds = 0;
let rosterInterval = null;

// Routing & View switching
function showView(view, params = {}) {
  clearInterval(timerInterval);
  clearInterval(rosterInterval);
  const root = document.getElementById('app-root');

  if (view === 'home') {
    renderHomeView(root);
  } else if (view === 'admin') {
    renderAdminView(root);
  } else if (view === 'session') {
    renderSessionView(root, params.code);
  } else if (view === 'practice') {
    renderOpenPracticeView(root, params.topic);
  }
}

const CS_TOPICS_META = [
  { name: 'Data Structures & Algorithms', icon: '⚡', desc: 'Trees, graphs, DP & complexity', accent: 'from-indigo-500/20 to-blue-500/10 text-indigo-300' },
  { name: 'Operating Systems', icon: '🖥️', desc: 'Processes, deadlocks & paging', accent: 'from-cyan-500/20 to-teal-500/10 text-cyan-300' },
  { name: 'Database Management Systems (DBMS)', icon: '🗄️', desc: 'ACID, indexing & normal forms', accent: 'from-emerald-500/20 to-green-500/10 text-emerald-300' },
  { name: 'Computer Networks', icon: '🌐', desc: 'TCP/IP, routing & DNS', accent: 'from-sky-500/20 to-indigo-500/10 text-sky-300' },
  { name: 'OOP & System Design', icon: '🧩', desc: 'SOLID, patterns & scalability', accent: 'from-purple-500/20 to-pink-500/10 text-purple-300' },
  { name: 'Web & Full Stack Systems', icon: '🚀', desc: 'REST, CORS, auth & caching', accent: 'from-amber-500/20 to-orange-500/10 text-amber-300' }
];

// ==========================================
// 1. HOME VIEW
// ==========================================
function renderHomeView(root) {
  root.innerHTML = `
    <div class="py-6 sm:py-10 space-y-12 sm:space-y-14">
      <!-- Hero Section -->
      <div class="text-center max-w-3xl mx-auto space-y-5">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.05] backdrop-blur-md border border-white/10 text-indigo-300 text-xs font-semibold shadow-sm">
          <span class="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          <span>Powered by Intelligent Misconception Analysis</span>
        </div>
        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12]">
          Master Computer Science with an <span class="gradient-text">Adaptive AI Tutor</span>
        </h1>
        <p class="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
          Practice questions across Operating Systems, Algorithms, Databases, and Networks. When you get stuck, the AI pinpoints <span class="text-indigo-300 font-semibold">why you got confused</span> and builds deep conceptual clarity.
        </p>
      </div>

      <!-- Action Split Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
        <!-- Join Exam / Session Card -->
        <div class="glass-card-glow rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/30 hover:shadow-2xl hover:shadow-indigo-500/15">
          <div class="space-y-5">
            <div class="flex items-center justify-between">
              <div class="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-white/10 flex items-center justify-center text-2xl">🎓</div>
              <span class="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-white/10">Direct Join</span>
            </div>
            <div class="space-y-2">
              <h2 class="text-2xl font-bold text-white tracking-tight">Join Exam or Class Session</h2>
              <p class="text-slate-400 text-sm leading-relaxed">
                Have a session code from your instructor? Enter it below to join the live assessment immediately.
              </p>
            </div>
            <div class="space-y-3 pt-1">
              <input id="input-session-code" type="text" placeholder="e.g. CS-2026-X" class="glass-input w-full rounded-xl px-4 py-3.5 text-white font-mono uppercase tracking-wider placeholder:text-slate-500">
              <input id="input-student-name" type="text" placeholder="Your Full Name" class="glass-input w-full rounded-xl px-4 py-3.5 text-white placeholder:text-slate-500">
            </div>
          </div>
          <button onclick="handleJoinSession()" class="mt-7 w-full py-3.5 px-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 font-bold rounded-xl border border-white/10 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] text-white">
            Enter Assessment Session →
          </button>
        </div>

        <!-- Open Practice Card -->
        <div class="glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-emerald-500/10">
          <div class="space-y-5">
            <div class="flex items-center justify-between">
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-white/10 flex items-center justify-center text-2xl">⚡</div>
              <span class="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-white/10">Self-Paced</span>
            </div>
            <div class="space-y-2">
              <h2 class="text-2xl font-bold text-white tracking-tight">Open Practice Arena</h2>
              <p class="text-slate-400 text-sm leading-relaxed">
                Practice 60+ curriculum-aligned questions across 6 computer science disciplines with instant AI explanations after every attempt.
              </p>
            </div>
            <div class="grid grid-cols-2 gap-3 text-xs text-slate-200 pt-1">
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 transition-colors hover:bg-white/[0.08]">🖥️ Operating Systems</div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 transition-colors hover:bg-white/[0.08]">⚡ Data Structures</div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 transition-colors hover:bg-white/[0.08]">🗄️ Database (DBMS)</div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 transition-colors hover:bg-white/[0.08]">🌐 Networks & TCP</div>
            </div>
          </div>
          <button onclick="showView('practice')" class="mt-7 w-full py-3.5 px-6 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-white/25 font-bold rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] text-white">
            Start Free Practice →
          </button>
        </div>
      </div>

      <!-- Core CS Classifications Responsive Grid -->
      <div class="max-w-5xl mx-auto space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <span class="text-xs font-mono font-semibold uppercase tracking-wider text-indigo-400">6 Core Domains</span>
            <h3 class="text-xl sm:text-2xl font-bold text-white mt-0.5">Explore Computer Science Tracks</h3>
          </div>
          <span class="text-xs text-slate-400">Click any track to jump straight into practice</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          ${CS_TOPICS_META.map(t => `
            <button onclick="showView('practice', { topic: '${t.name}' })" class="glass-card text-left rounded-2xl p-5 border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06] hover:shadow-xl hover:shadow-indigo-500/10 group">
              <div class="flex items-start justify-between gap-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${t.accent} border border-white/10 flex items-center justify-center text-lg shrink-0 transition-transform duration-300 group-hover:scale-110">
                  ${t.icon}
                </div>
                <span class="text-xs text-slate-500 group-hover:text-indigo-300 transition-colors">Practice →</span>
              </div>
              <h4 class="text-sm font-bold text-white mt-4 leading-snug">${t.name}</h4>
              <p class="text-xs text-slate-400 mt-1">${t.desc}</p>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// Join session handler
async function handleJoinSession() {
  const code = document.getElementById('input-session-code').value.trim();
  const name = document.getElementById('input-student-name').value.trim();
  if (!code) return alert('Please enter a session code');
  if (!name) return alert('Please enter your name');

  try {
    const res = await fetch(`/api/sessions/${encodeURIComponent(code)}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentName: name })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to join session');

    currentAttendee = data.attendee;
    currentSession = data.session;
    sessionQuestions = data.questions;
    activeQuestionIndex = 0;
    userAnswers = {};

    showView('session', { code });
  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// 2. ADMIN AUTHENTICATION & COMMAND CENTER
// ==========================================
function isAdminAuthenticated() {
  return localStorage.getItem('admin_authenticated') === 'true' || sessionStorage.getItem('admin_authenticated') === 'true';
}

function renderAdminLoginGate(root) {
  root.innerHTML = `
    <div class="max-w-md mx-auto py-12 sm:py-16 space-y-6">
      <div class="glass-card-glow rounded-3xl p-8 sm:p-10 text-center space-y-6 border border-white/10">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-500 via-indigo-600 to-purple-600 flex items-center justify-center text-3xl shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
          🔐
        </div>
        <div class="space-y-2">
          <span class="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-white/10 text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-300">Restricted Admin Access</span>
          <h2 class="text-2xl font-extrabold text-white tracking-tight">Admin Command Center</h2>
          <p class="text-slate-400 text-xs leading-relaxed">Enter your Secret Master Admin Passcode to configure exams, author questions, and inspect live student attendance.</p>
        </div>

        <form onsubmit="handleAdminLogin(event)" class="space-y-4 text-left">
          <div>
            <input id="admin-passcode-input" type="password" placeholder="Enter Secret Admin Passcode" required class="glass-input w-full rounded-xl px-4 py-3.5 text-white text-center tracking-widest text-lg font-mono placeholder:text-xs placeholder:tracking-normal placeholder:text-slate-500">
          </div>

          <div class="flex items-center justify-between text-xs text-slate-400 px-1">
            <label class="flex items-center gap-2.5 cursor-pointer hover:text-slate-200 transition-colors">
              <input type="checkbox" id="admin-remember-me" checked class="rounded border-white/20 bg-slate-900 text-indigo-500 focus:ring-indigo-500/40">
              <span>Stay logged in on this device</span>
            </label>
          </div>

          <div id="admin-login-error" class="hidden text-rose-300 text-xs font-medium bg-rose-500/10 p-3 rounded-xl border border-rose-500/20 text-center"></div>

          <button id="admin-login-btn" type="submit" class="w-full py-3.5 px-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 font-bold rounded-xl border border-white/10 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] text-white text-sm">
            Unlock Admin Authority →
          </button>
        </form>
      </div>
    </div>
  `;
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const input = document.getElementById('admin-passcode-input');
  const passcode = (input.value || '').trim();
  const errorEl = document.getElementById('admin-login-error');
  const btn = document.getElementById('admin-login-btn');
  const remember = document.getElementById('admin-remember-me').checked;

  btn.disabled = true;
  btn.textContent = 'Verifying Passcode...';
  errorEl.classList.add('hidden');

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Access denied');

    // Store persistently so it never asks again on this browser
    if (remember) {
      localStorage.setItem('admin_authenticated', 'true');
    }
    sessionStorage.setItem('admin_authenticated', 'true');

    renderAdminView(document.getElementById('app-root'));
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = 'Unlock Admin Authority →';
  }
}

function handleAdminLogout() {
  localStorage.removeItem('admin_authenticated');
  sessionStorage.removeItem('admin_authenticated');
  showView('home');
}

async function renderAdminView(root) {
  if (!isAdminAuthenticated()) {
    renderAdminLoginGate(root);
    return;
  }

  root.innerHTML = `
    <div class="space-y-8 py-2">
      <!-- Admin Header Bar -->
      <div class="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <span>👑 Command & Authority Center</span>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold border border-white/10">Admin Verified</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Smart Learning System Dashboard</h1>
          <p class="text-slate-400 text-sm">Configure exams, share instant student links, author questions, and monitor live attendance.</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <button onclick="handleAdminLogout()" class="px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] font-semibold rounded-xl text-slate-200 text-xs border border-white/10 hover:border-white/20 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-1.5">
            <span>🔒 Lock & Logout</span>
          </button>
          <button onclick="openCreateSessionModal()" class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 font-semibold rounded-xl text-white text-sm border border-white/10 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] flex items-center gap-2">
            <span>+ Create New Exam Session</span>
          </button>
        </div>
      </div>

      <!-- Active Sessions & Links Hero -->
      <div id="admin-sessions-container" class="space-y-4">
        <div class="glass-card rounded-2xl p-6 border border-white/10 text-slate-400 text-sm animate-pulse">Loading active sessions...</div>
      </div>

      <!-- Two Column Responsive Grid: Question Creator + Live Attendee Monitor -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <!-- Question Studio Card -->
        <div class="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h2 class="text-lg font-bold text-white flex items-center gap-2">
                <span>✏️ Question Setup Studio</span>
              </h2>
              <p class="text-slate-400 text-xs mt-0.5">Author new questions or trigger AI generation</p>
            </div>
            <button onclick="handleAIGenerateQuestion()" class="px-3.5 py-2 rounded-xl bg-purple-500/15 border border-white/10 hover:border-purple-400/40 text-purple-300 hover:bg-purple-500/25 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5">
              ✨ AI Generate
            </button>
          </div>

          <form id="form-create-question" onsubmit="handleCreateCustomQuestion(event)" class="space-y-4 text-sm">
            <div>
              <label class="block text-slate-300 text-xs font-semibold mb-1.5">Topic</label>
              <select id="q-topic" class="glass-input w-full rounded-xl p-3 text-white">
                <option class="bg-slate-900">Data Structures & Algorithms</option>
                <option class="bg-slate-900">Operating Systems</option>
                <option class="bg-slate-900">Database Management Systems (DBMS)</option>
                <option class="bg-slate-900">Computer Networks</option>
                <option class="bg-slate-900">OOP & System Design</option>
                <option class="bg-slate-900">Web & Full Stack Systems</option>
              </select>
            </div>

            <div>
              <label class="block text-slate-300 text-xs font-semibold mb-1.5">Question Title</label>
              <input id="q-title" type="text" placeholder="e.g. TCP 3-Way Handshake SYN Floods" required class="glass-input w-full rounded-xl p-3 text-white placeholder:text-slate-500">
            </div>

            <div>
              <label class="block text-slate-300 text-xs font-semibold mb-1.5">Question Prompt</label>
              <textarea id="q-prompt" rows="2" placeholder="Write question details..." required class="glass-input w-full rounded-xl p-3 text-white placeholder:text-slate-500"></textarea>
            </div>

            <div>
              <label class="block text-slate-300 text-xs font-semibold mb-1.5">Correct Answer</label>
              <input id="q-correct" type="text" placeholder="Exact correct answer" required class="glass-input w-full rounded-xl p-3 text-white placeholder:text-slate-500">
            </div>

            <div>
              <label class="block text-slate-300 text-xs font-semibold mb-1.5">AI Misconception Diagnostic Key</label>
              <textarea id="q-misconception" rows="2" placeholder="Why do students get confused on this topic? (Explains their flawed intuition)" class="glass-input w-full rounded-xl p-3 text-white placeholder:text-slate-500"></textarea>
            </div>

            <button type="submit" class="w-full py-3 px-5 bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 hover:border-white/25 rounded-xl font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]">
              Save Question to System Bank
            </button>
          </form>
        </div>

        <!-- Live Attendee & Submission Monitor -->
        <div class="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6 flex flex-col">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h2 class="text-lg font-bold text-white flex items-center gap-2">
                <span>👥 Live Attendance & Exam Telemetry</span>
              </h2>
              <p class="text-slate-400 text-xs mt-0.5">Real-time student progress and diagnostic scores</p>
            </div>
            <span class="inline-flex items-center gap-2 text-xs text-emerald-300 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-full border border-white/10">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Tracking
            </span>
          </div>

          <div id="admin-roster-container" class="overflow-x-auto text-sm flex-1">
            <p class="text-slate-400 text-xs">Select or create a session to monitor attendee progress.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  loadAdminSessions();
}

async function loadAdminSessions() {
  const container = document.getElementById('admin-sessions-container');
  try {
    const res = await fetch('/api/sessions');
    const data = await res.json();
    const sessions = data.sessions || [];

    if (sessions.length === 0) {
      container.innerHTML = `
        <div class="glass-card rounded-3xl p-8 sm:p-10 border border-white/10 text-center space-y-4">
          <div class="text-3xl">📋</div>
          <p class="text-slate-300 font-medium">No active exam sessions found yet.</p>
          <button onclick="openCreateSessionModal()" class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 rounded-xl text-white font-semibold text-sm border border-white/10 shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5">
            Create First Session
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
        ${sessions.map((sess) => `
          <div class="glass-card-glow rounded-2xl p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/35 hover:shadow-xl hover:shadow-indigo-500/10">
            <div class="space-y-2.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-white font-bold text-base tracking-tight">${sess.title}</span>
                <span class="px-2.5 py-0.5 text-xs font-semibold rounded-lg bg-indigo-500/20 border border-white/10 text-indigo-300 font-mono">${sess.code}</span>
                <span class="px-2.5 py-0.5 text-xs font-semibold rounded-lg bg-white/[0.06] border border-white/10 text-slate-300 capitalize">${sess.mode}</span>
              </div>
              <div class="text-xs text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span>📚 ${sess.topic}</span>
                <span>🔢 ${sess.question_limit} Questions</span>
                <span>⏱️ ${sess.time_limit_minutes} Mins</span>
              </div>
            </div>
            <div class="flex items-center gap-2.5 shrink-0">
              <button onclick="openShareWebsiteModal('${window.location.origin}/session/${sess.code}', '${sess.title}')" class="px-4 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-white/10 hover:border-emerald-400/40 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5">
                <span>🔗 Share Exam</span>
              </button>
              <button onclick="startRosterMonitoring('${sess.id}')" class="px-4 py-2 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-white/25 rounded-xl text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5">
                View Roster
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    // Default monitor the newest session
    if (sessions.length > 0) {
      startRosterMonitoring(sessions[0].id);
    }
  } catch (err) {
    container.innerHTML = `<div class="glass-card rounded-2xl p-5 border border-rose-500/30 text-rose-300 text-sm">Failed to load sessions: ${err.message}</div>`;
  }
}

function startRosterMonitoring(sessionId) {
  clearInterval(rosterInterval);
  fetchAndRenderRoster(sessionId);
  rosterInterval = setInterval(() => fetchAndRenderRoster(sessionId), 3000);
}

async function fetchAndRenderRoster(sessionId) {
  const container = document.getElementById('admin-roster-container');
  if (!container) return;

  try {
    const res = await fetch(`/api/sessions/${sessionId}/roster`);
    const data = await res.json();
    const roster = data.roster || [];

    if (roster.length === 0) {
      container.innerHTML = `
        <div class="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-slate-400 text-xs space-y-1.5">
          <div class="text-xl">⏳</div>
          <p class="font-medium text-slate-300">Waiting for students to join</p>
          <p>No students have joined this session yet. Share the session link above.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="rounded-2xl border border-white/10 overflow-hidden bg-slate-950/30">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-white/10 bg-white/[0.03] text-slate-300">
              <th class="py-3.5 px-4 font-semibold">Student</th>
              <th class="py-3.5 px-4 font-semibold">Status</th>
              <th class="py-3.5 px-4 font-semibold">Answered</th>
              <th class="py-3.5 px-4 font-semibold">Score</th>
              <th class="py-3.5 px-4 font-semibold">AI Confusion Insight</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            ${roster.map(att => `
              <tr class="hover:bg-white/[0.04] transition-colors">
                <td class="py-3.5 px-4 font-semibold text-white">${att.student_name}</td>
                <td class="py-3.5 px-4">
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border border-white/10 ${att.status === 'completed' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-cyan-500/15 text-cyan-300'}">
                    ${att.status}
                  </span>
                </td>
                <td class="py-3.5 px-4 text-slate-300">${att.answered_count} Qs</td>
                <td class="py-3.5 px-4 font-bold ${att.score >= 70 ? 'text-emerald-400' : 'text-amber-400'}">${att.score}%</td>
                <td class="py-3.5 px-4 text-slate-400 max-w-[220px] truncate" title="${att.last_misconception}">
                  ${att.last_misconception}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="text-rose-400 text-xs p-4">Roster error: ${err.message}</div>`;
  }
}

// Create custom question
async function handleCreateCustomQuestion(e) {
  e.preventDefault();
  const topic = document.getElementById('q-topic').value;
  const title = document.getElementById('q-title').value.trim();
  const prompt = document.getElementById('q-prompt').value.trim();
  const correct = document.getElementById('q-correct').value.trim();
  const misconception = document.getElementById('q-misconception').value.trim();

  try {
    const res = await fetch('/api/questions/custom', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic,
        title,
        prompt,
        correct_answer: correct,
        misconception_key: misconception,
        type: 'short_answer'
      })
    });
    if (!res.ok) throw new Error('Failed to create question');
    alert('Question successfully saved to the system bank!');
    document.getElementById('form-create-question').reset();
  } catch (err) {
    alert(err.message);
  }
}

// AI Question Generator trigger
async function handleAIGenerateQuestion() {
  const topic = document.getElementById('q-topic').value;
  try {
    const res = await fetch('/api/questions/ai-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    const q = data.question;
    document.getElementById('q-title').value = q.title;
    document.getElementById('q-prompt').value = q.prompt;
    document.getElementById('q-correct').value = q.correct_answer;
    document.getElementById('q-misconception').value = q.misconception_key;
    alert(`✨ AI generated question on ${topic}! Review and click Save.`);
  } catch (err) {
    alert('AI Generation error: ' + err.message);
  }
}

// Modal for creating session
function openCreateSessionModal() {
  const modal = document.createElement('div');
  modal.id = 'create-session-modal';
  modal.className = 'fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6';
  modal.innerHTML = `
    <div class="glass-card-glow rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border border-white/10">
      <div class="flex items-center justify-between border-b border-white/10 pb-4">
        <h3 class="text-xl font-bold text-white tracking-tight">Create Exam or Practice Session</h3>
        <button onclick="document.getElementById('create-session-modal').remove()" class="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-400 hover:text-white transition flex items-center justify-center">✕</button>
      </div>

      <div class="space-y-4 text-sm">
        <div>
          <label class="block text-slate-300 text-xs font-semibold mb-1.5">Session Title</label>
          <input id="sess-title" type="text" placeholder="e.g. Operating Systems Final Exam" class="glass-input w-full rounded-xl p-3 text-white placeholder:text-slate-500">
        </div>

        <div>
          <label class="block text-slate-300 text-xs font-semibold mb-1.5">Topic</label>
          <select id="sess-topic" class="glass-input w-full rounded-xl p-3 text-white">
            <option class="bg-slate-900">Data Structures & Algorithms</option>
            <option class="bg-slate-900">Operating Systems</option>
            <option class="bg-slate-900">Database Management Systems (DBMS)</option>
            <option class="bg-slate-900">Computer Networks</option>
            <option class="bg-slate-900">OOP & System Design</option>
            <option class="bg-slate-900">Web & Full Stack Systems</option>
            <option class="bg-slate-900">All Topics</option>
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-slate-300 text-xs font-semibold mb-1.5">Question Limit</label>
            <select id="sess-limit" class="glass-input w-full rounded-xl p-3 text-white">
              <option class="bg-slate-900" value="5">5 Questions</option>
              <option class="bg-slate-900" value="10" selected>10 Questions</option>
              <option class="bg-slate-900" value="20">20 Questions</option>
              <option class="bg-slate-900" value="50">50 Questions</option>
            </select>
          </div>
          <div>
            <label class="block text-slate-300 text-xs font-semibold mb-1.5">Time Limit</label>
            <select id="sess-timer" class="glass-input w-full rounded-xl p-3 text-white">
              <option class="bg-slate-900" value="15">15 Minutes</option>
              <option class="bg-slate-900" value="30" selected>30 Minutes</option>
              <option class="bg-slate-900" value="60">60 Minutes</option>
              <option class="bg-slate-900" value="0">Untimed (Practice)</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-slate-300 text-xs font-semibold mb-1.5">Session Mode</label>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="flex items-center gap-2.5 p-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-xl cursor-pointer transition-colors">
              <input type="radio" name="sess-mode" value="exam" checked class="text-indigo-500">
              <span class="text-xs font-medium text-white">Exam (Review at end)</span>
            </label>
            <label class="flex items-center gap-2.5 p-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-xl cursor-pointer transition-colors">
              <input type="radio" name="sess-mode" value="practice" class="text-indigo-500">
              <span class="text-xs font-medium text-white">Practice (Instant AI)</span>
            </label>
          </div>
        </div>
      </div>

      <div class="flex justify-end gap-3 pt-2 border-t border-white/10">
        <button onclick="document.getElementById('create-session-modal').remove()" class="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-sm font-medium transition-all">Cancel</button>
        <button onclick="submitNewSession()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 font-semibold text-white text-sm border border-white/10 shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5">Launch Session</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

async function submitNewSession() {
  const title = document.getElementById('sess-title').value.trim();
  const topic = document.getElementById('sess-topic').value;
  const questionLimit = parseInt(document.getElementById('sess-limit').value, 10);
  const timeLimitMinutes = parseInt(document.getElementById('sess-timer').value, 10);
  const mode = document.querySelector('input[name="sess-mode"]:checked').value;

  try {
    const res = await fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, topic, questionLimit, timeLimitMinutes, mode })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    document.getElementById('create-session-modal').remove();
    alert(`Session Created! Shareable Code: ${data.session.code}`);
    loadAdminSessions();
  } catch (err) {
    alert(err.message);
  }
}

// ==========================================
// 3. STUDENT SESSION & PRACTICE ARENA
// ==========================================
function renderSessionView(root, code) {
  if (!currentSession || sessionQuestions.length === 0) {
    root.innerHTML = `<div class="glass-card rounded-3xl p-12 text-center text-slate-400 border border-white/10">Loading session...</div>`;
    return;
  }

  const q = sessionQuestions[activeQuestionIndex];
  const isLast = activeQuestionIndex === sessionQuestions.length - 1;
  const progressPct = Math.round(((activeQuestionIndex + 1) / sessionQuestions.length) * 100);

  // Init timer if exam mode
  if (currentSession.mode === 'exam' && currentSession.time_limit_minutes > 0 && remainingSeconds === 0) {
    remainingSeconds = currentSession.time_limit_minutes * 60;
    startExamTimer();
  }

  root.innerHTML = `
    <div class="max-w-4xl mx-auto space-y-6 py-2">
      <!-- Session Bar -->
      <div class="glass-card rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="px-3 py-1 bg-indigo-500/15 border border-white/10 text-indigo-300 font-mono text-xs font-bold rounded-lg">${currentSession.code}</span>
            <span class="text-white font-bold text-sm hidden sm:inline">${currentSession.title}</span>
            <span class="text-xs px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300">${q.topic}</span>
          </div>
          <div class="flex items-center gap-3 sm:gap-4">
            ${currentSession.mode === 'exam' && currentSession.time_limit_minutes > 0 ? `
              <div id="exam-timer-display" class="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/25 flex items-center gap-1.5">
                <span>⏱️</span>
                <span id="timer-text">--:--</span>
              </div>
            ` : `
              <span class="text-xs text-emerald-300 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-white/10">⚡ Self-Paced Practice</span>
            `}
            <span class="text-xs text-slate-300 font-semibold font-mono">Q ${activeQuestionIndex + 1} / ${sessionQuestions.length}</span>
          </div>
        </div>
        <!-- Progress Track -->
        <div class="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-300" style="width: ${progressPct}%"></div>
        </div>
      </div>

      <!-- Question Card -->
      <div class="glass-card-glow rounded-3xl p-6 sm:p-8 lg:p-10 border border-white/10 space-y-7">
        <div class="space-y-2">
          <span class="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-white/10 text-[11px] uppercase font-mono tracking-wider text-indigo-300 font-bold">${q.type.replace('_', ' ')}</span>
          <h2 class="text-xl sm:text-2xl font-bold text-white leading-snug">${q.prompt}</h2>
        </div>

        <!-- Question Body by Type -->
        <div id="question-interaction-container">
          ${renderQuestionInputByType(q)}
        </div>

        <!-- Action Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-white/10">
          <button onclick="prevQuestion()" ${activeQuestionIndex === 0 ? 'disabled class="px-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/5 opacity-40 cursor-not-allowed text-xs font-semibold text-slate-500"' : 'class="px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold rounded-xl text-slate-200 transition-all duration-200 hover:-translate-y-0.5"'}>
            ← Previous
          </button>
          <div class="flex flex-wrap items-center gap-3">
            <button onclick="submitCurrentAnswer()" class="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 border border-white/10 font-semibold text-xs sm:text-sm rounded-xl text-white shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
              ${currentSession.mode === 'practice' ? 'Check with AI Tutor' : 'Save Answer'}
            </button>
            ${isLast ? `
              <button onclick="finishSession()" class="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 border border-white/10 font-semibold text-xs sm:text-sm rounded-xl text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
                Submit Exam →
              </button>
            ` : `
              <button onclick="nextQuestion()" class="px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold rounded-xl text-slate-200 transition-all duration-200 hover:-translate-y-0.5">
                Next →
              </button>
            `}
          </div>
        </div>

        <!-- AI Misconception Diagnostic Drawer Container -->
        <div id="ai-diagnostic-drawer" class="hidden mt-6 pt-6 border-t border-white/10"></div>
      </div>
    </div>
  `;

  updateTimerDisplay();
}

function renderQuestionInputByType(q) {
  const savedAnswer = userAnswers[q.id] || '';

  if (q.type === 'mcq') {
    return `
      <div class="grid grid-cols-1 gap-3.5">
        ${(q.options || []).map((opt, i) => {
          const letter = String.fromCharCode(65 + i);
          const isSelected = savedAnswer === opt;
          return `
            <div onclick="selectMCQOption('${escapeHtml(opt)}')" class="cursor-pointer p-4 sm:p-5 rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-4 ${isSelected ? 'bg-indigo-500/20 border-indigo-400/70 text-white shadow-lg shadow-indigo-500/15' : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/25 text-slate-200'}">
              <span class="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 border border-white/10 transition-colors ${isSelected ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30' : 'bg-white/[0.05] text-slate-400'}">${letter}</span>
              <span class="text-sm font-medium leading-relaxed">${opt}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  if (q.type === 'short_answer') {
    return `
      <div class="space-y-2.5">
        <label class="block text-xs font-semibold text-slate-300">Explain your reasoning in your own words:</label>
        <textarea id="short-answer-input" rows="4" oninput="userAnswers['${q.id}'] = this.value" placeholder="Type your conceptual explanation..." class="glass-input w-full rounded-2xl p-4 text-white text-sm placeholder:text-slate-500">${savedAnswer}</textarea>
      </div>
    `;
  }

  if (q.type === 'code') {
    return `
      <div class="space-y-3 font-mono text-xs">
        <div class="flex items-center justify-between text-slate-300 bg-white/[0.04] px-4 py-2.5 rounded-xl border border-white/10">
          <span class="font-semibold">Live JavaScript / Code Sandbox</span>
          <button onclick="runCodeInSandbox()" class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-sans text-xs font-semibold border border-white/10 transition-all hover:-translate-y-0.5">▶ Run Code</button>
        </div>
        <textarea id="code-sandbox-input" rows="7" class="glass-input w-full rounded-2xl p-4 text-emerald-300 font-mono text-xs leading-relaxed">${savedAnswer || q.code_snippet || '// Write your solution here'}</textarea>
        <div id="code-console-output" class="p-4 bg-slate-950/70 rounded-xl text-slate-400 text-xs border border-white/10">Console output will appear here...</div>
      </div>
    `;
  }
}

function selectMCQOption(opt) {
  const q = sessionQuestions[activeQuestionIndex];
  userAnswers[q.id] = opt;
  // Re-render interaction container
  document.getElementById('question-interaction-container').innerHTML = renderQuestionInputByType(q);
}

function runCodeInSandbox() {
  const code = document.getElementById('code-sandbox-input').value;
  const consoleOut = document.getElementById('code-console-output');
  const q = sessionQuestions[activeQuestionIndex];
  userAnswers[q.id] = code;

  try {
    const logs = [];
    const customConsole = { log: (...args) => logs.push(args.join(' ')) };
    const fn = new Function('console', code);
    fn(customConsole);
    consoleOut.innerHTML = `<span class="text-emerald-400">Execution Success:</span><br>${logs.length > 0 ? logs.join('<br>') : 'Code executed with no output.'}`;
  } catch (err) {
    consoleOut.innerHTML = `<span class="text-rose-400">Runtime Error:</span> ${err.message}`;
  }
}

async function submitCurrentAnswer() {
  const q = sessionQuestions[activeQuestionIndex];
  const ans = userAnswers[q.id];
  if (!ans) return alert('Please select or write an answer before submitting.');

  const drawer = document.getElementById('ai-diagnostic-drawer');
  drawer.classList.remove('hidden');
  drawer.innerHTML = `<div class="p-4 text-indigo-400 text-xs animate-pulse">🤖 AI Diagnostic Engine is analyzing your reasoning...</div>`;

  try {
    const res = await fetch('/api/diagnose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attendeeId: currentAttendee ? currentAttendee.id : null,
        questionId: q.id,
        studentAnswer: ans
      })
    });
    const diag = await res.json();

    drawer.innerHTML = `
      <div class="rounded-2xl p-6 border ${diag.isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-indigo-950/45 border-indigo-400/30'} backdrop-blur-md space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <span class="text-xl">${diag.isCorrect ? '✅' : '🤖'}</span>
            <span class="font-bold text-sm ${diag.isCorrect ? 'text-emerald-300' : 'text-indigo-300'}">
              ${diag.isCorrect ? 'Mastery Confirmed' : 'AI Misconception Diagnostic'}
            </span>
          </div>
          <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg border border-white/10 ${diag.isCorrect ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}">
            Score: ${diag.score}%
          </span>
        </div>

        <div class="text-xs text-slate-300 leading-relaxed space-y-1.5">
          <strong class="text-white block">Why you got confused:</strong>
          <p class="text-slate-200 bg-slate-950/50 p-3.5 rounded-xl border border-white/10">${diag.whyConfused}</p>
        </div>

        <div class="text-xs text-slate-300 leading-relaxed space-y-1.5">
          <strong class="text-indigo-300 block">Core Computer Science Principle:</strong>
          <p class="text-slate-300 bg-slate-950/50 p-3.5 rounded-xl border border-white/10">${diag.coreConcept}</p>
        </div>

        <div class="text-xs text-emerald-300 bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/25">
          <strong class="text-emerald-200">Correct Solution:</strong> ${diag.correctSolution}
        </div>
      </div>
    `;
  } catch (err) {
    drawer.innerHTML = `<div class="text-rose-400 text-xs">Diagnostic error: ${err.message}</div>`;
  }
}

function prevQuestion() {
  if (activeQuestionIndex > 0) {
    activeQuestionIndex--;
    renderSessionView(document.getElementById('app-root'), currentSession.code);
  }
}

function nextQuestion() {
  if (activeQuestionIndex < sessionQuestions.length - 1) {
    activeQuestionIndex++;
    renderSessionView(document.getElementById('app-root'), currentSession.code);
  }
}

async function finishSession() {
  clearInterval(timerInterval);
  const root = document.getElementById('app-root');

  // Submit completion
  if (currentAttendee) {
    try {
      await fetch(`/api/sessions/${currentSession.code}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attendeeId: currentAttendee.id })
      });
    } catch (e) {}
  }

  // Calculate score
  let correctCount = 0;
  sessionQuestions.forEach(q => {
    const ans = userAnswers[q.id];
    if (ans && ans.toLowerCase().trim() === q.correct_answer.toLowerCase().trim()) {
      correctCount++;
    }
  });

  const percentage = Math.round((correctCount / sessionQuestions.length) * 100);

  root.innerHTML = `
    <div class="max-w-2xl mx-auto py-8 sm:py-12">
      <div class="glass-card-glow rounded-3xl p-8 sm:p-10 border border-white/10 text-center space-y-7">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-3xl shadow-lg ring-1 ring-white/20">
          🎉
        </div>
        <div class="space-y-1.5">
          <span class="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-white/10 text-xs uppercase tracking-wider font-mono text-indigo-300 font-bold">Assessment Complete</span>
          <h2 class="text-3xl font-extrabold text-white tracking-tight">Official Performance Scorecard</h2>
          <p class="text-slate-400 text-sm">${currentAttendee ? currentAttendee.student_name : 'Student'}</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 py-6 border-y border-white/10">
          <div class="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <div class="text-xs text-slate-400 font-medium">Total Score</div>
            <div class="text-3xl font-black mt-1 ${percentage >= 70 ? 'text-emerald-400' : 'text-amber-400'}">${percentage}%</div>
          </div>
          <div class="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <div class="text-xs text-slate-400 font-medium">Solved</div>
            <div class="text-3xl font-black text-white mt-1">${correctCount} / ${sessionQuestions.length}</div>
          </div>
          <div class="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
            <div class="text-xs text-slate-400 font-medium">Session Mode</div>
            <div class="text-xl font-bold text-indigo-300 capitalize mt-2">${currentSession.mode}</div>
          </div>
        </div>

        <div class="flex flex-wrap justify-center gap-3">
          <button onclick="showView('home')" class="px-6 py-3 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5">
            Back to Home
          </button>
          <button onclick="showView('practice')" class="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 border border-white/10 rounded-xl text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5">
            Practice More Questions →
          </button>
        </div>
      </div>
    </div>
  `;
}

// Timer mechanics
function startExamTimer() {
  timerInterval = setInterval(() => {
    remainingSeconds--;
    updateTimerDisplay();
    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      alert('Time has expired! Auto-submitting assessment now.');
      finishSession();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const el = document.getElementById('timer-text');
  if (!el) return;
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ==========================================
// 4. OPEN PRACTICE VIEW
// ==========================================
function selectPracticeTopicCard(topicName) {
  const select = document.getElementById('open-topic-select');
  if (select) select.value = topicName;
  document.querySelectorAll('.practice-topic-card').forEach(card => {
    const isMatch = card.dataset.topic === topicName;
    card.className = `practice-topic-card text-left rounded-2xl p-5 border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
      isMatch
        ? 'bg-indigo-500/20 border-indigo-400/70 shadow-lg shadow-indigo-500/15'
        : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/25'
    }`;
  });
}

async function renderOpenPracticeView(root, preselectedTopic = null) {
  const activeTopic = preselectedTopic || 'Operating Systems';

  root.innerHTML = `
    <div class="max-w-5xl mx-auto space-y-8 py-4 sm:py-6">
      <div class="text-center space-y-3 max-w-2xl mx-auto">
        <span class="inline-block px-3.5 py-1 rounded-full bg-emerald-500/10 border border-white/10 text-emerald-300 text-xs font-semibold">
          ⚡ Self-Paced AI Tutoring
        </span>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Open Practice Arena</h1>
        <p class="text-slate-400 text-sm sm:text-base">Select a Computer Science discipline and question limit to start instant adaptive learning.</p>
      </div>

      <!-- Responsive Topic Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        ${CS_TOPICS_META.map(t => {
          const isMatch = t.name === activeTopic;
          return `
            <button type="button" data-topic="${t.name}" onclick="selectPracticeTopicCard('${t.name}')" class="practice-topic-card text-left rounded-2xl p-5 border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
              isMatch
                ? 'bg-indigo-500/20 border-indigo-400/70 shadow-lg shadow-indigo-500/15'
                : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-white/25'
            }">
              <div class="flex items-center justify-between gap-2">
                <span class="w-10 h-10 rounded-xl bg-gradient-to-br ${t.accent} border border-white/10 flex items-center justify-center text-lg">${t.icon}</span>
                <span class="text-[11px] font-semibold text-indigo-300">${isMatch ? 'Selected' : 'Select'}</span>
              </div>
              <h3 class="text-sm font-bold text-white mt-3.5">${t.name}</h3>
              <p class="text-xs text-slate-400 mt-1">${t.desc}</p>
            </button>
          `;
        }).join('')}
      </div>

      <div class="glass-card-glow rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label class="block text-slate-300 text-xs font-semibold mb-2">Subject / Topic</label>
            <select id="open-topic-select" onchange="selectPracticeTopicCard(this.value)" class="glass-input w-full rounded-xl p-3.5 text-white text-sm">
              ${CS_TOPICS_META.map(t => `<option class="bg-slate-900" ${t.name === activeTopic ? 'selected' : ''}>${t.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-slate-300 text-xs font-semibold mb-2">Question Count</label>
            <select id="open-limit-select" class="glass-input w-full rounded-xl p-3.5 text-white text-sm">
              <option class="bg-slate-900" value="5">5 Questions</option>
              <option class="bg-slate-900" value="10" selected>10 Questions</option>
              <option class="bg-slate-900" value="20">20 Questions</option>
            </select>
          </div>
        </div>

        <button onclick="startOpenPractice()" class="w-full py-3.5 px-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 font-bold text-white rounded-xl border border-white/10 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]">
          Start Practice Session Now →
        </button>
      </div>
    </div>
  `;
}

async function startOpenPractice() {
  const topic = document.getElementById('open-topic-select').value;
  const limit = parseInt(document.getElementById('open-limit-select').value, 10);

  try {
    const res = await fetch(`/api/questions?topic=${encodeURIComponent(topic)}&limit=${limit}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    currentSession = {
      id: `open-${Date.now()}`,
      code: 'PRACTICE',
      title: `${topic} Practice`,
      topic,
      mode: 'practice',
      time_limit_minutes: 0
    };
    currentAttendee = null;
    sessionQuestions = data.questions;
    activeQuestionIndex = 0;
    userAnswers = {};

    showView('session', { code: 'PRACTICE' });
  } catch (err) {
    alert(err.message);
  }
}

function escapeHtml(str) {
  return (str || '').replace(/"/g, '&quot;');
}

// Share Website Modal & Social Integrations
let cachedNetworkInfo = null;

async function getNetworkInfo() {
  if (cachedNetworkInfo) return cachedNetworkInfo;
  try {
    const res = await fetch('/api/network-info');
    if (res.ok) cachedNetworkInfo = await res.json();
  } catch (err) {}
  return cachedNetworkInfo || { lanIp: '10.133.251.129', port: 3000, lanUrl: 'http://10.133.251.129:3000', localUrl: 'http://localhost:3000' };
}

async function openShareWebsiteModal(customUrl = null, title = 'AI Smart Learning System') {
  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const netInfo = isLocalHost ? await getNetworkInfo() : null;

  let lanLink = '';
  let localLink = '';

  if (isLocalHost && netInfo) {
    if (customUrl) {
      try {
        const parsed = new URL(customUrl, window.location.origin);
        lanLink = `${netInfo.lanUrl}${parsed.pathname}${parsed.search}`;
        localLink = `${netInfo.localUrl}${parsed.pathname}${parsed.search}`;
      } catch (e) {
        lanLink = `${netInfo.lanUrl}${customUrl.startsWith('/') ? '' : '/'}${customUrl}`;
        localLink = `${netInfo.localUrl}${customUrl.startsWith('/') ? '' : '/'}${customUrl}`;
      }
    } else {
      lanLink = netInfo.lanUrl;
      localLink = netInfo.localUrl;
    }
  }

  const primaryShareUrl = isLocalHost
    ? lanLink
    : (customUrl ? new URL(customUrl, window.location.origin).href : window.location.origin);
  const encodedUrl = encodeURIComponent(primaryShareUrl);
  const shareText = encodeURIComponent(`Practice Computer Science questions on the AI Smart Learning System: ${primaryShareUrl}`);

  const existing = document.getElementById('share-website-modal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'share-website-modal';
  modal.className = 'fixed inset-0 bg-slate-950/75 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6';
  modal.innerHTML = `
    <div class="glass-card-glow rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 border border-white/10">
      <div class="flex items-center justify-between border-b border-white/10 pb-4">
        <div class="flex items-center gap-2.5">
          <span class="text-xl">🔗</span>
          <h3 class="text-lg font-bold text-white tracking-tight">Share ${title}</h3>
        </div>
        <button onclick="document.getElementById('share-website-modal').remove()" class="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-400 hover:text-white transition flex items-center justify-center">✕</button>
      </div>

      <div class="space-y-4">
        <p class="text-slate-400 text-xs leading-relaxed">
          Anyone with this link can open the website, enter their name, and immediately practice or take computer science exams.
        </p>

        <!-- Primary Shareable Link -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <label class="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
              <span>${isLocalHost ? '📶' : '🌐'}</span> ${isLocalHost ? 'Shareable Link (Phones / Other PCs on your Wi-Fi):' : 'Public Shareable Link (Works Anywhere):'}
            </label>
            <span class="text-[10px] text-slate-400">Recommended</span>
          </div>
          <div class="flex items-center gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-emerald-500/30">
            <input type="text" value="${primaryShareUrl}" id="share-link-input" readonly class="w-full bg-transparent text-emerald-300 font-mono text-xs focus:outline-none select-all px-1.5">
            <button onclick="copyText('share-link-input', 'copy-btn-text')" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold shrink-0 border border-white/10 transition-all hover:-translate-y-0.5 flex items-center gap-1">
              <span id="copy-btn-text">📋 Copy Link</span>
            </button>
          </div>
        </div>

        ${isLocalHost ? `
        <!-- Local PC Link -->
        <div class="space-y-2">
          <label class="text-[11px] font-semibold text-indigo-300 flex items-center gap-1.5">
            <span>💻</span> Local PC Link (Only for this computer):
          </label>
          <div class="flex items-center gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-white/10">
            <input type="text" value="${localLink}" id="share-local-input" readonly class="w-full bg-transparent text-indigo-300 font-mono text-xs focus:outline-none select-all px-1.5">
            <button onclick="copyText('share-local-input', 'copy-local-btn')" class="px-3 py-1.5 bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-200 rounded-lg text-xs font-medium shrink-0 transition">
              <span id="copy-local-btn">Copy</span>
            </button>
          </div>
        </div>
        ` : ''}

        <!-- Social Share Quick Actions -->
        <div class="grid grid-cols-2 gap-3 pt-1">
          <a href="https://api.whatsapp.com/send?text=${shareText}" target="_blank" rel="noopener" class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-white/10 hover:border-emerald-400/40 text-emerald-300 font-semibold text-xs transition-all hover:-translate-y-0.5">
            <span>💬 WhatsApp</span>
          </a>
          <a href="mailto:?subject=${encodeURIComponent(title)}&body=${shareText}" class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-white/25 text-slate-200 font-semibold text-xs transition-all hover:-translate-y-0.5">
            <span>✉️ Email</span>
          </a>
        </div>

        <!-- QR Code for Mobile Scanning -->
        <div class="bg-white/[0.03] p-4 rounded-2xl border border-white/10 flex flex-col items-center gap-2.5 text-center">
          <span class="text-[11px] text-slate-300 font-medium">📷 ${isLocalHost ? 'Scan with phone camera to open on Wi-Fi:' : 'Scan with phone camera to open:'}</span>
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodedUrl}&bgcolor=0b0f19&color=34d399" alt="QR Code" class="w-32 h-32 rounded-xl border border-white/10 p-1.5 bg-slate-950 shadow-md">
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function copyText(inputId, btnId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.select();
  navigator.clipboard.writeText(input.value);
  const btn = document.getElementById(btnId);
  if (btn) {
    const originalText = btn.textContent;
    btn.textContent = '✅ Copied!';
    setTimeout(() => {
      if (btn) btn.textContent = originalText;
    }, 2000);
  }
}

function copyShareLink() {
  copyText('share-link-input', 'copy-btn-text');
}

// Initial Boot
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  if (path.startsWith('/session/')) {
    const code = path.replace('/session/', '');
    showView('session', { code });
  } else if (path === '/admin') {
    showView('admin');
  } else if (path === '/practice') {
    showView('practice');
  } else {
    showView('home');
  }
});
