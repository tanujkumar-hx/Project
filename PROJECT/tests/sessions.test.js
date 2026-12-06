const test = require('node:test');
const assert = require('node:assert');
const { resetDb, closeDb } = require('../src/lib/db');
const {
  createSession,
  getSessionByCode,
  joinSession,
  recordSubmission,
  getSessionRoster,
  getAllSessions,
  completeSessionForAttendee,
  getPerformanceAnalytics
} = require('../src/lib/sessions');

test('Session & Attendance Management handles session creation, student join, and live progress', async () => {
  await resetDb();

  const session = await createSession({
    title: 'OS Midterm Assessment',
    topic: 'Operating Systems',
    questionLimit: 10,
    timeLimitMinutes: 30,
    mode: 'exam'
  });

  assert.ok(session.id);
  assert.ok(session.code.startsWith('CS-'), 'Code should start with CS-');
  assert.strictEqual(session.question_limit, 10);
  assert.strictEqual(session.mode, 'exam');

  const fetched = await getSessionByCode(session.code);
  assert.strictEqual(fetched.id, session.id);

  // Student joins
  const attendee = await joinSession(session.code, 'Elena Rostova');
  assert.ok(attendee.id);
  assert.strictEqual(attendee.student_name, 'Elena Rostova');
  assert.strictEqual(attendee.session_id, session.id);

  // Student submits answer
  await recordSubmission({
    attendeeId: attendee.id,
    questionId: 'os-1',
    studentAnswer: 'Linear ordering',
    isCorrect: true,
    whyConfused: 'Understood circular wait prevention',
    score: 100
  });

  // Verify live roster
  const roster = await getSessionRoster(session.id);
  assert.strictEqual(roster.length, 1);
  assert.strictEqual(roster[0].student_name, 'Elena Rostova');
  assert.strictEqual(roster[0].answered_count, 1);
  assert.strictEqual(roster[0].score, 100);

  const completed = await completeSessionForAttendee(attendee.id);
  assert.strictEqual(completed.status, 'completed');

  const all = await getAllSessions();
  assert.strictEqual(all.length, 1);

  await recordSubmission({
    attendeeId: attendee.id,
    questionId: 'os-2',
    studentAnswer: 'Wrong answer',
    isCorrect: false,
    whyConfused: 'Confused virtual memory with physical paging',
    score: 0
  });

  const analytics = await getPerformanceAnalytics();
  assert.strictEqual(analytics.domainStats.length, 12);
  const osStat = analytics.domainStats.find(d => d.topic === 'Operating Systems');
  assert.strictEqual(osStat.attempts, 2);
  assert.strictEqual(osStat.correctCount, 1);
  assert.strictEqual(osStat.accuracy, 50);
  assert.strictEqual(analytics.topMisconceptions.length, 1);
  assert.strictEqual(analytics.topMisconceptions[0].topic, 'Operating Systems');

  await closeDb();
});
