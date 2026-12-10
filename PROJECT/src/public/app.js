// AI Smart Learning System - Client Application

let currentSession = null;
let currentAttendee = null;
let sessionQuestions = [];
let activeQuestionIndex = 0;
let userAnswers = {};
let evaluatedAnswers = {};
let timerInterval = null;
let remainingSeconds = 0;
let rosterInterval = null;

// Routing & View switching
function updateNavActiveState(view) {
  document.querySelectorAll('.nav-pill').forEach(btn => {
    const isActive = btn.dataset.nav === view;
    if (isActive) {
      btn.classList.add('bg-white/10', 'text-white', 'shadow-sm');
      btn.classList.remove('text-slate-300');
    } else {
      btn.classList.remove('bg-white/10', 'text-white', 'shadow-sm');
      btn.classList.add('text-slate-300');
    }
  });
}

function showView(view, params = {}) {
  clearInterval(timerInterval);
  clearInterval(rosterInterval);
  updateNavActiveState(view);
  const root = document.getElementById('app-root');

  if (view === 'home') {
    renderHomeView(root);
  } else if (view === 'admin') {
    renderAdminView(root);
  } else if (view === 'session') {
    renderSessionView(root, params.code);
  } else if (view === 'practice') {
    renderOpenPracticeView(root, params.topic);
  } else if (view === 'analytics') {
    renderAnalyticsView(root);
  }
}

const CS_TOPICS_META = [
  {
    name: 'Data Structures & Algorithms',
    short: 'Algorithms',
    desc: 'Trees, graphs, dynamic programming & complexity',
    accent: 'from-indigo-500/25 to-blue-500/10 text-indigo-300 border-indigo-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg>'
  },
  {
    name: 'Operating Systems',
    short: 'OS Internals',
    desc: 'Processes, semaphores, deadlocks & paging',
    accent: 'from-cyan-500/25 to-teal-500/10 text-cyan-300 border-cyan-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25z"/></svg>'
  },
  {
    name: 'Database Management Systems (DBMS)',
    short: 'Databases',
    desc: 'ACID transactions, B-tree indexing & normal forms',
    accent: 'from-emerald-500/25 to-green-500/10 text-emerald-300 border-emerald-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"/></svg>'
  },
  {
    name: 'Computer Networks',
    short: 'Networking',
    desc: 'TCP/IP handshakes, routing, subnetting & DNS',
    accent: 'from-sky-500/25 to-indigo-500/10 text-sky-300 border-sky-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"/></svg>'
  },
  {
    name: 'OOP & System Design',
    short: 'Architecture',
    desc: 'SOLID principles, design patterns & scale',
    accent: 'from-violet-500/25 to-fuchsia-500/10 text-violet-300 border-violet-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"/></svg>'
  },
  {
    name: 'Web & Full Stack Systems',
    short: 'Web Systems',
    desc: 'REST APIs, CORS, caching & cloud resilience',
    accent: 'from-amber-500/25 to-orange-500/10 text-amber-300 border-amber-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"/></svg>'
  },
  {
    name: 'Software Engineering',
    short: 'Software Eng.',
    desc: 'SDLC, Agile/Scrum, testing, cohesion & COCOMO',
    accent: 'from-teal-500/25 to-emerald-500/10 text-teal-300 border-teal-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085"/></svg>'
  },
  {
    name: 'Web Programming',
    short: 'Web Prog.',
    desc: 'HTML5, CSS Grid/Flexbox, DOM events & async JS',
    accent: 'from-pink-500/25 to-rose-500/10 text-pink-300 border-pink-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z"/></svg>'
  },
  {
    name: 'Data Analytics',
    short: 'Data Analytics',
    desc: 'ETL/ELT, SQL aggregations, statistics & ML metrics',
    accent: 'from-blue-500/25 to-cyan-500/10 text-blue-300 border-blue-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>'
  },
  {
    name: 'Cryptography & Network Security',
    short: 'Cryptography',
    desc: 'AES/RSA, hashing, digital signatures & PKI/TLS',
    accent: 'from-rose-500/25 to-amber-500/10 text-rose-300 border-rose-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/></svg>'
  },
  {
    name: 'Computer Organization & Architecture',
    short: 'COA (BCA)',
    desc: 'Von Neumann, caches, pipelining & digital logic',
    accent: 'from-fuchsia-500/25 to-indigo-500/10 text-fuchsia-300 border-fuchsia-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3"/></svg>'
  },
  {
    name: 'Programming in C & Python',
    short: 'C & Python (BCA)',
    desc: 'Pointers, malloc/union, recursion & Python structures',
    accent: 'from-lime-500/25 to-emerald-500/10 text-lime-300 border-lime-400/20',
    svg: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z"/></svg>'
  }
];

// ==========================================
// 1. HOME VIEW
// ==========================================
function renderHomeView(root) {
  root.innerHTML = `
    <div class="view-enter py-4 sm:py-8 space-y-12 sm:space-y-16">
      <!-- Hero Section -->
      <div class="text-center max-w-3xl mx-auto space-y-6">
        <div class="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.04] backdrop-blur-xl border border-white/10 text-indigo-300 text-xs font-semibold shadow-sm">
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-indigo-400"></span>
          </span>
          <span>Intelligent Misconception Diagnostics</span>
          <span class="text-slate-600">|</span>
          <span class="font-mono text-[11px] text-cyan-300">Live CS Lab</span>
        </div>

        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
          Master Computer Science with an
          <span class="relative inline-block">
            <span class="gradient-text">Adaptive AI Tutor</span>
            <span class="hidden sm:block absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-indigo-500/0 via-indigo-400/70 to-cyan-400/0"></span>
          </span>
        </h1>

        <p class="text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
          Practice across Software Engineering, Web Programming, Computer Networks, Data Analytics, Cryptography, and core BCA subjects. On every wrong attempt, the AI pinpoints <span class="text-slate-200 font-semibold">why you got confused</span> and rebuilds the core principle.
        </p>

        <!-- Sleek Metric Strip -->
        <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1 text-xs">
          <div class="px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-slate-300 font-medium">
            <span class="font-mono font-bold text-white">120+</span> Curated Prompts
          </div>
          <div class="px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-slate-300 font-medium">
            <span class="font-mono font-bold text-cyan-300">12</span> CS & BCA Tracks
          </div>
          <div class="px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-slate-300 font-medium">
            <span class="font-mono font-bold text-emerald-300">Live</span> JS Code Sandbox
          </div>
        </div>
      </div>

      <!-- Bento Action Split Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
        <!-- Join Exam / Session Card -->
        <div class="glass-card-glow rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/35 hover:shadow-2xl hover:shadow-indigo-500/20">
          <div class="space-y-5">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-cyan-500/10 border border-white/15 flex items-center justify-center text-indigo-300">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342"/></svg>
                </div>
                <span class="text-[11px] font-mono uppercase tracking-widest text-slate-400">01 / Live Room</span>
              </div>
              <span class="text-[11px] font-semibold px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/20">Direct Join</span>
            </div>

            <div class="space-y-1.5">
              <h2 class="text-2xl font-bold text-white tracking-tight">Join Exam or Class Session</h2>
              <p class="text-slate-400 text-sm leading-relaxed">
                Have a session code from your instructor? Enter it below to join the live assessment immediately.
              </p>
            </div>

            <div class="space-y-3 pt-1">
              <input id="input-session-code" type="text" placeholder="Session Code (e.g. CS-2026-X)" class="glass-input w-full rounded-xl px-4 py-3.5 text-white font-mono uppercase tracking-wider text-sm placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-500">
              <input id="input-student-name" type="text" placeholder="Your Full Name" class="glass-input w-full rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-slate-500">
            </div>
          </div>

          <button type="button" onclick="handleJoinSession()" class="shine-btn mt-7 w-full min-h-[48px] py-3.5 px-6 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-bold text-sm rounded-xl border border-white/15 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/45 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] text-white flex items-center justify-center gap-2">
            <span>Enter Assessment Session</span>
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
          </button>
        </div>

        <!-- Open Practice Card -->
        <div class="glass-card rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-emerald-500/10">
          <div class="space-y-5">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-teal-500/10 border border-white/15 flex items-center justify-center text-emerald-300">
                  <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg>
                </div>
                <span class="text-[11px] font-mono uppercase tracking-widest text-slate-400">02 / Self-Paced</span>
              </div>
              <span class="text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">Instant AI</span>
            </div>

            <div class="space-y-1.5">
              <h2 class="text-2xl font-bold text-white tracking-tight">Open Practice Arena</h2>
              <p class="text-slate-400 text-sm leading-relaxed">
                Practice curriculum-aligned CS challenges across 6 disciplines with instant misconception diagnostics after every attempt.
              </p>
            </div>

            <div class="grid grid-cols-2 gap-3 text-xs text-slate-200 pt-1">
              ${CS_TOPICS_META.slice(0, 4).map(t => `
                <button type="button" onclick="showView('practice', { topic: '${t.name}' })" class="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 transition-all text-left group">
                  <span class="text-indigo-300 group-hover:scale-110 transition-transform">${t.svg}</span>
                  <span class="font-medium truncate">${t.short}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <button type="button" onclick="showView('practice')" class="mt-7 w-full min-h-[48px] py-3.5 px-6 bg-white/[0.07] hover:bg-white/[0.13] border border-white/10 hover:border-white/25 font-bold text-sm rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] text-white flex items-center justify-center gap-2">
            <span>Start Free Practice</span>
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
          </button>
        </div>
      </div>

      <!-- Core CS Classifications Bento Grid -->
      <div class="max-w-5xl mx-auto space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
          <div>
            <span class="text-xs font-mono font-semibold uppercase tracking-wider text-indigo-400">Curriculum Tracks</span>
            <h3 class="text-xl sm:text-2xl font-bold text-white mt-0.5 tracking-tight">Explore Computer Science Domains</h3>
          </div>
          <span class="text-xs text-slate-400">Select a domain to launch targeted practice</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          ${CS_TOPICS_META.map(t => `
            <button type="button" onclick="showView('practice', { topic: '${t.name}' })" class="glass-card text-left rounded-2xl p-6 border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06] hover:shadow-xl hover:shadow-indigo-500/10 group">
              <div class="flex items-start justify-between gap-3">
                <div class="w-11 h-11 rounded-xl bg-gradient-to-br ${t.accent} border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                  ${t.svg}
                </div>
                <span class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 group-hover:text-indigo-300 transition-colors">
                  <span>Practice</span>
                  <svg class="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
                </span>
              </div>
              <h4 class="text-sm font-bold text-white mt-4 leading-snug">${t.name}</h4>
              <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">${t.desc}</p>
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
    evaluatedAnswers = {};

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
    <div class="view-enter max-w-md mx-auto py-12 sm:py-16 space-y-6">
      <div class="glass-card-glow rounded-3xl p-8 sm:p-10 text-center space-y-6 border border-white/10">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/20 text-white">
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>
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

          <button id="admin-login-btn" type="submit" class="shine-btn w-full min-h-[48px] py-3.5 px-6 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-bold rounded-xl border border-white/15 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] text-white text-sm">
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
    <div class="view-enter space-y-8 py-2">
      <!-- Admin Header Bar -->
      <div class="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <span>Command & Authority Center</span>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold border border-emerald-400/20">Admin Verified</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Smart Learning System Dashboard</h1>
          <p class="text-slate-400 text-sm">Configure exams, share instant student links, author questions, and monitor live attendance.</p>
        </div>
        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <button type="button" onclick="handleAdminLogout()" class="px-4 py-2.5 min-h-[42px] bg-white/[0.05] hover:bg-white/[0.1] font-semibold rounded-xl text-slate-200 text-xs border border-white/10 hover:border-white/20 transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-1.5">
            <span>Lock & Logout</span>
          </button>
          <button type="button" onclick="openCreateSessionModal()" class="shine-btn px-5 py-2.5 min-h-[42px] bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-semibold rounded-xl text-white text-sm border border-white/15 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] flex items-center gap-2">
            <span>+ Create New Exam Session</span>
          </button>
        </div>
      </div>

      <!-- Bento Telemetry Stat Strip -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div class="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between">
          <div>
            <div class="text-xs text-slate-400 font-medium">Active Sessions</div>
            <div id="stat-sessions-count" class="text-2xl font-extrabold text-white font-mono mt-1">—</div>
          </div>
          <div class="w-10 h-10 rounded-xl bg-indigo-500/15 border border-white/10 flex items-center justify-center text-indigo-300">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/></svg>
          </div>
        </div>
        <div class="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between">
          <div>
            <div class="text-xs text-slate-400 font-medium">Session Roster</div>
            <div id="stat-roster-count" class="text-2xl font-extrabold text-cyan-300 font-mono mt-1">—</div>
          </div>
          <div class="w-10 h-10 rounded-xl bg-cyan-500/15 border border-white/10 flex items-center justify-center text-cyan-300">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
          </div>
        </div>
        <div class="glass-card rounded-2xl p-5 border border-white/10 flex items-center justify-between">
          <div>
            <div class="text-xs text-slate-400 font-medium">Average Roster Score</div>
            <div id="stat-avg-score" class="text-2xl font-extrabold text-emerald-300 font-mono mt-1">—</div>
          </div>
          <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-white/10 flex items-center justify-center text-emerald-300">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>
          </div>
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
                <span>Question Setup Studio</span>
              </h2>
              <p class="text-slate-400 text-xs mt-0.5">Author new questions or trigger AI generation</p>
            </div>
            <button type="button" onclick="handleAIGenerateQuestion()" class="px-3.5 py-2 rounded-xl bg-violet-500/15 border border-violet-400/25 hover:border-violet-400/50 text-violet-300 hover:bg-violet-500/25 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5">
              ✨ AI Generate
            </button>
          </div>

          <form id="form-create-question" onsubmit="handleCreateCustomQuestion(event)" class="space-y-4 text-sm">
            <div>
              <label class="block text-slate-300 text-xs font-semibold mb-1.5">Topic</label>
              <select id="q-topic" class="glass-input w-full rounded-xl p-3 text-white">
                ${CS_TOPICS_META.map(t => `<option class="bg-slate-900">${t.name}</option>`).join('')}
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

            <button type="submit" class="w-full min-h-[44px] py-3 px-5 bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 hover:border-white/25 rounded-xl font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]">
              Save Question to System Bank
            </button>
          </form>
        </div>

        <!-- Live Attendee & Submission Monitor -->
        <div class="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6 flex flex-col">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <h2 class="text-lg font-bold text-white flex items-center gap-2">
                <span>Live Attendance & Exam Telemetry</span>
              </h2>
              <p class="text-slate-400 text-xs mt-0.5">Real-time student progress and diagnostic scores</p>
            </div>
            <span class="inline-flex items-center gap-2 text-xs text-emerald-300 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-400/20">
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
  const sessionsCountEl = document.getElementById('stat-sessions-count');
  try {
    const res = await fetch('/api/sessions');
    const data = await res.json();
    const sessions = data.sessions || [];
    if (sessionsCountEl) sessionsCountEl.textContent = sessions.length;

    if (sessions.length === 0) {
      const rosterCountEl = document.getElementById('stat-roster-count');
      const avgScoreEl = document.getElementById('stat-avg-score');
      if (rosterCountEl) rosterCountEl.textContent = '0';
      if (avgScoreEl) avgScoreEl.textContent = '—';
      container.innerHTML = `
        <div class="glass-card rounded-3xl p-8 sm:p-10 border border-white/10 text-center space-y-4">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/15 border border-white/10 flex items-center justify-center text-indigo-300">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
          </div>
          <p class="text-slate-300 font-medium">No active exam sessions found yet.</p>
          <button type="button" onclick="openCreateSessionModal()" class="shine-btn px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 rounded-xl text-white font-semibold text-sm border border-white/10 shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5">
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
                <span>${sess.topic}</span>
                <span class="text-slate-600">•</span>
                <span>${sess.question_limit} Qs</span>
                <span class="text-slate-600">•</span>
                <span>${sess.time_limit_minutes} Mins</span>
              </div>
            </div>
            <div class="flex items-center gap-2.5 shrink-0">
              <button type="button" onclick="openShareWebsiteModal('${window.location.origin}/session/${sess.code}', '${sess.title}')" class="px-4 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-white/10 hover:border-emerald-400/40 text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5">
                <span>Share Exam</span>
              </button>
              <button type="button" onclick="startRosterMonitoring('${sess.id}')" class="px-4 py-2 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-white/25 rounded-xl text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5">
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

    const rosterCountEl = document.getElementById('stat-roster-count');
    const avgScoreEl = document.getElementById('stat-avg-score');
    if (rosterCountEl) rosterCountEl.textContent = roster.length;
    if (avgScoreEl) {
      if (roster.length === 0) {
        avgScoreEl.textContent = '—';
      } else {
        const avg = Math.round(roster.reduce((sum, a) => sum + (a.score || 0), 0) / roster.length);
        avgScoreEl.textContent = `${avg}%`;
      }
    }

    if (roster.length === 0) {
      container.innerHTML = `
        <div class="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center text-slate-400 text-xs space-y-2">
          <div class="w-10 h-10 mx-auto rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-slate-400">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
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
            ${CS_TOPICS_META.map(t => `<option class="bg-slate-900">${t.name}</option>`).join('')}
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
function jumpToQuestion(index) {
  if (index >= 0 && index < sessionQuestions.length) {
    activeQuestionIndex = index;
    renderSessionView(document.getElementById('app-root'), currentSession.code);
  }
}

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
    <div class="view-enter max-w-4xl mx-auto space-y-6 py-2">
      <!-- Session Bar -->
      <div class="glass-card rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="px-3 py-1 bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 font-mono text-xs font-bold rounded-lg">${currentSession.code}</span>
            <span class="text-white font-bold text-sm hidden sm:inline">${currentSession.title}</span>
            <span class="text-xs px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300">${q.topic}</span>
          </div>
          <div class="flex items-center gap-3 sm:gap-4">
            ${currentSession.mode === 'exam' && currentSession.time_limit_minutes > 0 ? `
              <div id="exam-timer-display" class="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/25 flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                <span id="timer-text">--:--</span>
              </div>
            ` : `
              <span class="text-xs text-emerald-300 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20">Self-Paced Practice</span>
            `}
            <span class="text-xs text-slate-300 font-semibold font-mono">Q ${activeQuestionIndex + 1} / ${sessionQuestions.length}</span>
          </div>
        </div>
        <!-- Progress Track -->
        <div class="w-full h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 rounded-full transition-all duration-300" style="width: ${progressPct}%"></div>
        </div>
        <!-- Quick Question Stepper -->
        <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
          ${sessionQuestions.map((item, idx) => {
            const isCurrent = idx === activeQuestionIndex;
            const hasAns = Boolean(userAnswers[item.id]);
            return `
              <button type="button" onclick="jumpToQuestion(${idx})" class="w-7 h-7 rounded-lg text-[11px] font-mono font-bold border transition-all ${
                isCurrent
                  ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/30'
                  : hasAns
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25 hover:bg-emerald-500/25'
                    : 'bg-white/[0.04] text-slate-400 border-white/10 hover:bg-white/[0.1] hover:text-white'
              }">${idx + 1}</button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Question Card -->
      <div class="glass-card-glow rounded-3xl p-6 sm:p-8 lg:p-10 border border-white/10 space-y-7">
        <div class="space-y-2.5">
          <span class="inline-block px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-[11px] uppercase font-mono tracking-wider text-indigo-300 font-bold">${q.type.replace('_', ' ')}</span>
          <h2 class="text-xl sm:text-2xl font-bold text-white leading-snug">${q.prompt}</h2>
        </div>

        <!-- Question Body by Type -->
        <div id="question-interaction-container">
          ${renderQuestionInputByType(q)}
        </div>

        <!-- Action Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-white/10">
          <button type="button" onclick="prevQuestion()" ${activeQuestionIndex === 0 ? 'disabled class="px-4 py-2.5 min-h-[42px] rounded-xl bg-white/[0.03] border border-white/5 opacity-40 cursor-not-allowed text-xs font-semibold text-slate-500"' : 'class="px-4 py-2.5 min-h-[42px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold rounded-xl text-slate-200 transition-all duration-200 hover:-translate-y-0.5"'}>
            ← Previous
          </button>
          <div class="flex flex-wrap items-center gap-3">
            <button type="button" onclick="submitCurrentAnswer()" class="shine-btn px-6 py-2.5 min-h-[42px] bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 border border-white/15 font-semibold text-xs sm:text-sm rounded-xl text-white shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
              ${currentSession.mode === 'practice' ? 'Check with AI Tutor' : 'Save Answer'}
            </button>
            ${isLast ? `
              <button type="button" onclick="finishSession()" class="shine-btn px-6 py-2.5 min-h-[42px] bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 border border-white/15 font-semibold text-xs sm:text-sm rounded-xl text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]">
                Submit Exam →
              </button>
            ` : `
              <button type="button" onclick="nextQuestion()" class="px-4 py-2.5 min-h-[42px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold rounded-xl text-slate-200 transition-all duration-200 hover:-translate-y-0.5">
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
      <div class="rounded-2xl border border-white/10 overflow-hidden bg-slate-950/80 font-mono text-xs shadow-xl">
        <div class="flex items-center justify-between text-slate-300 bg-white/[0.04] px-4 py-2.5 border-b border-white/10">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-rose-400/80"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-amber-400/80"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400/80"></span>
            <span class="ml-2 font-semibold text-[11px] text-slate-400">sandbox.js</span>
          </div>
          <button type="button" onclick="runCodeInSandbox()" class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-sans text-xs font-semibold border border-white/10 transition-all hover:-translate-y-0.5">▶ Run Code</button>
        </div>
        <textarea id="code-sandbox-input" rows="7" class="w-full bg-transparent p-4 text-emerald-300 font-mono text-xs leading-relaxed focus:outline-none">${savedAnswer || q.code_snippet || '// Write your solution here'}</textarea>
        <div id="code-console-output" class="p-4 bg-black/50 text-slate-400 text-xs border-t border-white/10">Console output will appear here...</div>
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
    if (res.ok) {
      evaluatedAnswers[q.id] = ans;
    }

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

  // Evaluate any answered questions that haven't been checked via /api/diagnose yet
  const diagnosePromises = [];
  sessionQuestions.forEach(q => {
    const ans = userAnswers[q.id];
    if (ans && evaluatedAnswers[q.id] !== ans) {
      diagnosePromises.push(
        fetch('/api/diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            attendeeId: currentAttendee ? currentAttendee.id : null,
            questionId: q.id,
            studentAnswer: ans
          })
        }).then(res => {
          if (res.ok) evaluatedAnswers[q.id] = ans;
          return res;
        })
      );
    }
  });

  if (diagnosePromises.length > 0) {
    await Promise.allSettled(diagnosePromises);
  }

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
    <div class="view-enter max-w-2xl mx-auto py-8 sm:py-12">
      <div class="glass-card-glow rounded-3xl p-8 sm:p-10 border border-white/10 text-center space-y-7">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg ring-1 ring-white/20 text-white">
          <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0"/></svg>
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
          <button type="button" onclick="showView('home')" class="px-6 py-3 min-h-[44px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5">
            Back to Home
          </button>
          <button type="button" onclick="showView('practice')" class="shine-btn px-6 py-3 min-h-[44px] bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 border border-white/15 rounded-xl text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 transition-all duration-200 hover:-translate-y-0.5">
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
    <div class="view-enter max-w-5xl mx-auto space-y-8 py-4 sm:py-6">
      <div class="text-center space-y-3 max-w-2xl mx-auto">
        <span class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-semibold">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Self-Paced AI Tutoring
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
                <span class="w-10 h-10 rounded-xl bg-gradient-to-br ${t.accent} border flex items-center justify-center">${t.svg}</span>
                <span class="text-[11px] font-semibold ${isMatch ? 'text-indigo-200' : 'text-slate-400'}">${isMatch ? 'Selected' : 'Select'}</span>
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

        <button type="button" onclick="startOpenPractice()" class="shine-btn w-full min-h-[48px] py-3.5 px-6 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 font-bold text-white rounded-xl border border-white/15 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]">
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
    evaluatedAnswers = {};

    showView('session', { code: 'PRACTICE' });
  } catch (err) {
    alert(err.message);
  }
}

function escapeHtml(str) {
  return (str || '').replace(/"/g, '&quot;');
}

function escapeText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

// ==========================================
// 5. PERFORMANCE ANALYTICS VIEW
// ==========================================
async function renderAnalyticsView(root) {
  root.innerHTML = `
    <div class="view-enter max-w-6xl mx-auto space-y-8 py-4 sm:py-6">
      <div class="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/20 text-cyan-300 text-xs font-semibold">
            <span class="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            Live Session Telemetry
          </span>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Performance Analytics</h1>
          <p class="text-slate-400 text-sm">Domain-wide accuracy across all 12 CS & BCA subjects and recurring misconception insights from stored sessions.</p>
        </div>
        <button type="button" onclick="renderAnalyticsView(document.getElementById('app-root'))" class="px-4 py-2.5 min-h-[42px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 hover:border-white/25 rounded-xl text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 shrink-0">
          ↻ Refresh Analytics
        </button>
      </div>

      <div id="analytics-content" class="space-y-8">
        <div class="glass-card rounded-3xl p-10 border border-white/10 text-center text-slate-400 text-sm animate-pulse">
          Loading performance analytics across 12 CS domains...
        </div>
      </div>
    </div>
  `;

  const container = document.getElementById('analytics-content');
  try {
    const res = await fetch('/api/analytics');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load analytics');

    const { summary, domainStats = [], topMisconceptions = [] } = data;
    const topicMetaMap = new Map(CS_TOPICS_META.map(t => [t.name, t]));

    container.innerHTML = `
      <!-- KPI Summary Bento Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div class="glass-card-glow rounded-2xl p-5 border border-white/10">
          <div class="text-xs text-slate-400 font-medium">Overall Accuracy</div>
          <div class="text-3xl font-black font-mono mt-1.5 ${summary.overallAccuracy >= 70 ? 'text-emerald-300' : summary.totalSubmissions > 0 ? 'text-amber-300' : 'text-slate-300'}">${summary.overallAccuracy}%</div>
          <div class="text-[11px] text-slate-500 mt-1">${summary.totalCorrect} of ${summary.totalSubmissions} correct</div>
        </div>
        <div class="glass-card rounded-2xl p-5 border border-white/10">
          <div class="text-xs text-slate-400 font-medium">Stored Sessions</div>
          <div class="text-3xl font-black font-mono text-white mt-1.5">${summary.totalSessions}</div>
          <div class="text-[11px] text-slate-500 mt-1">Exam & practice rooms</div>
        </div>
        <div class="glass-card rounded-2xl p-5 border border-white/10">
          <div class="text-xs text-slate-400 font-medium">Tracked Learners</div>
          <div class="text-3xl font-black font-mono text-cyan-300 mt-1.5">${summary.totalAttendees}</div>
          <div class="text-[11px] text-slate-500 mt-1">Session participants</div>
        </div>
        <div class="glass-card rounded-2xl p-5 border border-white/10">
          <div class="text-xs text-slate-400 font-medium">Total Submissions</div>
          <div class="text-3xl font-black font-mono text-indigo-300 mt-1.5">${summary.totalSubmissions}</div>
          <div class="text-[11px] text-slate-500 mt-1">Evaluated responses</div>
        </div>
      </div>

      <!-- 12 CS Domain Accuracy Bars -->
      <div class="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-white tracking-tight">Accuracy Across 12 CS & BCA Domains</h2>
            <p class="text-xs text-slate-400 mt-0.5">Percentage of correct answers recorded per curriculum subject</p>
          </div>
          <span class="text-xs font-mono px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300">${domainStats.length} Domains</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          ${domainStats.map(stat => {
            const meta = topicMetaMap.get(stat.topic) || { accent: 'from-indigo-500/20 to-blue-500/10 text-indigo-300 border-indigo-400/20', svg: '' };
            const hasAttempts = stat.attempts > 0;
            const barGradient = !hasAttempts
              ? 'from-slate-700 to-slate-600'
              : stat.accuracy >= 75
                ? 'from-emerald-500 to-cyan-400'
                : stat.accuracy >= 50
                  ? 'from-indigo-500 to-violet-400'
                  : 'from-rose-500 to-amber-400';
            const pctText = hasAttempts ? `${stat.accuracy}%` : 'No data';
            const pctClass = !hasAttempts
              ? 'text-slate-500'
              : stat.accuracy >= 75
                ? 'text-emerald-300'
                : stat.accuracy >= 50
                  ? 'text-indigo-300'
                  : 'text-amber-300';

            return `
              <div class="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all space-y-3">
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-9 h-9 rounded-xl bg-gradient-to-br ${meta.accent} border flex items-center justify-center shrink-0">
                      ${meta.svg}
                    </div>
                    <div class="min-w-0">
                      <div class="text-sm font-bold text-white truncate" title="${stat.topic}">${stat.topic}</div>
                      <div class="text-[11px] text-slate-400">
                        ${hasAttempts ? `${stat.correctCount}/${stat.attempts} correct • ${stat.sessionCount} session${stat.sessionCount === 1 ? '' : 's'}` : `0 attempts • ${stat.sessionCount} session${stat.sessionCount === 1 ? '' : 's'}`}
                      </div>
                    </div>
                  </div>
                  <span class="font-mono text-xs font-bold shrink-0 ${pctClass}">${pctText}</span>
                </div>
                <div class="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-r ${barGradient} transition-all duration-500" style="width: ${hasAttempts ? Math.max(stat.accuracy, 4) : 0}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Top Misconceptions from Stored Sessions -->
      <div class="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-white tracking-tight">Top Misconceptions From Stored Sessions</h2>
            <p class="text-xs text-slate-400 mt-0.5">Most frequent conceptual gaps flagged by the AI Misconception Diagnostic Engine</p>
          </div>
          <span class="text-xs font-mono px-3 py-1 rounded-full bg-rose-500/10 border border-rose-400/20 text-rose-300">${topMisconceptions.length} Flagged</span>
        </div>

        ${topMisconceptions.length === 0 ? `
          <div class="p-8 rounded-2xl bg-white/[0.02] border border-white/10 text-center space-y-2">
            <p class="text-sm font-semibold text-slate-200">No misconceptions recorded in stored sessions yet</p>
            <p class="text-xs text-slate-400 max-w-md mx-auto">Join an assessment session and submit answers to start tracking domain accuracy and recurring conceptual traps here.</p>
          </div>
        ` : `
          <div class="space-y-3.5">
            ${topMisconceptions.map((item, idx) => `
              <div class="p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-rose-400/30 transition-all space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 font-mono text-[11px] font-bold text-slate-300">#${idx + 1}</span>
                    <span class="text-sm font-bold text-white">${escapeText(item.questionTitle)}</span>
                    <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/20 text-[11px] font-medium text-indigo-300">${escapeText(item.topic)}</span>
                  </div>
                  <span class="px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-400/25 font-mono text-xs font-bold text-rose-300">
                    ${item.count} occurrence${item.count === 1 ? '' : 's'}
                  </span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed bg-slate-950/50 p-3.5 rounded-xl border border-white/10">
                  ${escapeText(item.misconception)}
                </p>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="glass-card rounded-2xl p-6 border border-rose-500/30 text-rose-300 text-sm">Failed to load analytics: ${err.message}</div>`;
  }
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
  } else if (path === '/analytics') {
    showView('analytics');
  } else {
    showView('home');
  }
});
