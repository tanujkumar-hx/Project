const test = require('node:test');
const assert = require('node:assert');
const http = require('http');
const { createServer } = require('../src/server');
const { resetDb, closeDb, getCollection } = require('../src/lib/db');
const { seedDatabaseIfEmpty } = require('../src/lib/questions');

function request(server, path, options = {}) {
  return new Promise((resolve, reject) => {
    const port = server.address().port;
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        path,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch (e) {
            json = data;
          }
          resolve({ status: res.statusCode, headers: res.headers, data: json });
        });
      }
    );
    req.on('error', reject);
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

test('HTTP API Server handles topics, session creation, student join, and diagnosis', async () => {
  await resetDb();
  await seedDatabaseIfEmpty();
  const app = createServer();
  await new Promise((resolve) => app.listen(0, '127.0.0.1', resolve));

  try {
    // 1. Fetch topics
    const topicsRes = await request(app, '/api/topics');
    assert.strictEqual(topicsRes.status, 200);
    assert.strictEqual(topicsRes.data.topics.length, 12);

    // 1.5. Test Admin Login Passcode Gate
    const badLogin = await request(app, '/api/admin/login', {
      method: 'POST',
      body: { passcode: 'wrongpassword' }
    });
    assert.strictEqual(badLogin.status, 401);

    const goodLogin = await request(app, '/api/admin/login', {
      method: 'POST',
      body: { passcode: 'admin123' }
    });
    assert.strictEqual(goodLogin.status, 200);
    assert.strictEqual(goodLogin.data.success, true);

    // 2. Create session
    const createRes = await request(app, '/api/sessions', {
      method: 'POST',
      body: {
        title: 'Networks Assessment',
        topic: 'Computer Networks',
        questionLimit: 5,
        timeLimitMinutes: 20,
        mode: 'exam'
      }
    });
    assert.strictEqual(createRes.status, 201);
    const session = createRes.data.session;
    assert.ok(session.code.startsWith('CS-'));

    // 3. Student joins session
    const joinRes = await request(app, `/api/sessions/${session.code}/join`, {
      method: 'POST',
      body: { studentName: 'Alex Rivera' }
    });
    assert.strictEqual(joinRes.status, 200);
    const attendee = joinRes.data.attendee;
    assert.strictEqual(attendee.student_name, 'Alex Rivera');

    // 4. Submit and diagnose answer
    const diagRes = await request(app, '/api/diagnose', {
      method: 'POST',
      body: {
        attendeeId: attendee.id,
        questionId: 'net-1',
        studentAnswer: 'To negotiate public encryption keys'
      }
    });
    assert.strictEqual(diagRes.status, 200);
    assert.strictEqual(diagRes.data.isCorrect, false);
    assert.ok(diagRes.data.whyConfused.length > 20);

    // 5. Check live roster
    const rosterRes = await request(app, `/api/sessions/${session.id}/roster`);
    assert.strictEqual(rosterRes.status, 200);
    assert.strictEqual(rosterRes.data.roster.length, 1);
    assert.strictEqual(rosterRes.data.roster[0].student_name, 'Alex Rivera');

    // 6. Check Performance Analytics endpoint
    const analyticsRes = await request(app, '/api/analytics');
    assert.strictEqual(analyticsRes.status, 200);
    assert.strictEqual(analyticsRes.data.domainStats.length, 12);
    assert.strictEqual(analyticsRes.data.summary.totalSubmissions, 1);
    assert.strictEqual(analyticsRes.data.topMisconceptions.length, 1);
    assert.strictEqual(analyticsRes.data.topMisconceptions[0].topic, 'Computer Networks');

    // 7. Submit Free Practice answers (attendeeId: null) and verify persistence + analytics aggregation
    const freeCorrectRes = await request(app, '/api/diagnose', {
      method: 'POST',
      body: {
        attendeeId: null,
        questionId: 'os-1',
        studentAnswer: 'Impose a strict global linear ordering on all resource types'
      }
    });
    assert.strictEqual(freeCorrectRes.status, 200);
    assert.strictEqual(freeCorrectRes.data.isCorrect, true);

    const freeWrongRes = await request(app, '/api/diagnose', {
      method: 'POST',
      body: {
        attendeeId: null,
        questionId: 'os-1',
        studentAnswer: 'Allow preemption of currently held resources'
      }
    });
    assert.strictEqual(freeWrongRes.status, 200);
    assert.strictEqual(freeWrongRes.data.isCorrect, false);

    const submissionsCol = await getCollection('submissions');
    const savedFreeSubs = await submissionsCol.find({ attendee_id: null }, { projection: { _id: 0 } }).toArray();
    assert.strictEqual(savedFreeSubs.length, 2);
    assert.strictEqual(savedFreeSubs[0].topic, 'Operating Systems');
    assert.strictEqual(savedFreeSubs[0].is_correct, true);
    assert.strictEqual(savedFreeSubs[0].score, 100);
    assert.strictEqual(savedFreeSubs[0].session_id, 'free-practice');
    assert.strictEqual(savedFreeSubs[0].session_code, 'PRACTICE');
    assert.strictEqual(savedFreeSubs[0].session_mode, 'practice');

    const updatedAnalyticsRes = await request(app, '/api/analytics');
    assert.strictEqual(updatedAnalyticsRes.status, 200);
    assert.strictEqual(updatedAnalyticsRes.data.summary.totalSubmissions, 3);
    assert.strictEqual(updatedAnalyticsRes.data.summary.totalCorrect, 1);
    assert.strictEqual(updatedAnalyticsRes.data.summary.overallAccuracy, 33);
    const osStat = updatedAnalyticsRes.data.domainStats.find(d => d.topic === 'Operating Systems');
    assert.strictEqual(osStat.attempts, 2);
    assert.strictEqual(osStat.correctCount, 1);
    assert.strictEqual(osStat.accuracy, 50);
    assert.strictEqual(updatedAnalyticsRes.data.topMisconceptions.length, 2);
  } finally {
    app.close();
    await closeDb();
  }
});
