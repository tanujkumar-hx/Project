const http = require('http');
const fs = require('fs');
const path = require('path');

const { connectDb, closeDb, isUsingMongoDb } = require('./lib/db');

const {
  TOPICS,
  getTopics,
  getAllQuestions,
  getQuestionsByTopic,
  getQuestionById,
  getQuestionsByIds,
  addCustomQuestion,
  seedDatabaseIfEmpty
} = require('./lib/questions');

const {
  createSession,
  getSessionByCode,
  getSessionById,
  getAllSessions,
  joinSession,
  recordSubmission,
  getSessionRoster,
  completeSessionForAttendee,
  getPerformanceAnalytics
} = require('./lib/sessions');

const {
  diagnoseConfusion,
  generateAIQuestion
} = require('./lib/ai-diagnostics');

const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'admin123';

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        resolve({});
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function createServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const parsedUrl = new URL(req.url, 'http://localhost');
      const pathname = parsedUrl.pathname;
      const query = Object.fromEntries(parsedUrl.searchParams.entries());
      const method = req.method;

      if (method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
      }

      // ==========================================
      // API ROUTES
      // ==========================================

      // GET /api/network-info
      if (method === 'GET' && pathname === '/api/network-info') {
        const port = server.address() ? server.address().port : (process.env.PORT || 3000);
        const interfaces = require('os').networkInterfaces();
        let lanIp = 'localhost';
        for (const name of Object.keys(interfaces)) {
          for (const net of interfaces[name]) {
            if (net.family === 'IPv4' && !net.internal) {
              lanIp = net.address;
              break;
            }
          }
        }
        return sendJson(res, 200, {
          port,
          lanIp,
          lanUrl: `http://${lanIp}:${port}`,
          localUrl: `http://localhost:${port}`
        });
      }

      // POST /api/admin/login
      if (method === 'POST' && pathname === '/api/admin/login') {
        const body = await parseBody(req);
        if (body.passcode === ADMIN_PASSCODE) {
          return sendJson(res, 200, { success: true, message: 'Admin verified successfully' });
        } else {
          return sendJson(res, 401, { error: 'Invalid admin passcode. Access denied.' });
        }
      }

      // GET /api/topics
      if (method === 'GET' && pathname === '/api/topics') {
        return sendJson(res, 200, { topics: getTopics() });
      }

      // GET /api/analytics
      if (method === 'GET' && pathname === '/api/analytics') {
        const analytics = await getPerformanceAnalytics();
        return sendJson(res, 200, analytics);
      }

      // GET /api/questions
      if (method === 'GET' && pathname === '/api/questions') {
        const topic = query.topic;
        const limit = query.limit ? parseInt(query.limit, 10) : null;
        let questions = [];
        if (topic) {
          questions = await getQuestionsByTopic(topic, limit);
        } else {
          questions = (await getAllQuestions()).slice(0, limit || 20);
        }
        return sendJson(res, 200, { questions });
      }

      // POST /api/questions/custom
      if (method === 'POST' && pathname === '/api/questions/custom') {
        const body = await parseBody(req);
        if (!body.prompt || !body.correct_answer) {
          return sendJson(res, 400, { error: 'Prompt and correct_answer are required' });
        }
        const q = await addCustomQuestion(body);
        return sendJson(res, 201, { question: q });
      }

      // POST /api/questions/ai-generate
      if (method === 'POST' && pathname === '/api/questions/ai-generate') {
        const body = await parseBody(req);
        const topic = body.topic || 'Operating Systems';
        const q = await generateAIQuestion(topic, body.type || 'mcq');
        return sendJson(res, 200, { question: q });
      }

      // GET /api/sessions
      if (method === 'GET' && pathname === '/api/sessions') {
        const sessions = await getAllSessions();
        return sendJson(res, 200, { sessions });
      }

      // POST /api/sessions
      if (method === 'POST' && pathname === '/api/sessions') {
        const body = await parseBody(req);
        const session = await createSession(body);
        return sendJson(res, 201, { session });
      }

      // GET /api/sessions/:codeOrId
      if (method === 'GET' && pathname.startsWith('/api/sessions/')) {
        const parts = pathname.split('/').filter(Boolean);
        const codeOrId = parts[2];

        // Match GET /api/sessions/:id/roster
        if (parts[3] === 'roster') {
          const roster = await getSessionRoster(codeOrId);
          return sendJson(res, 200, { roster });
        }

        const session = (await getSessionByCode(codeOrId)) || (await getSessionById(codeOrId));
        if (!session) {
          return sendJson(res, 404, { error: 'Session not found' });
        }

        const questions = await getQuestionsByIds(session.question_ids || []);
        return sendJson(res, 200, { session, questions });
      }

      // POST /api/sessions/:code/join
      if (method === 'POST' && pathname.includes('/join')) {
        const code = pathname.split('/')[3];
        const body = await parseBody(req);
        try {
          const attendee = await joinSession(code, body.studentName);
          const session = await getSessionByCode(code);
          const questions = await getQuestionsByIds(session.question_ids || []);
          return sendJson(res, 200, { attendee, session, questions });
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }
      }

      // POST /api/sessions/:code/complete
      if (method === 'POST' && pathname.includes('/complete')) {
        const body = await parseBody(req);
        const attendee = await completeSessionForAttendee(body.attendeeId);
        return sendJson(res, 200, { attendee });
      }

      // POST /api/diagnose
      if (method === 'POST' && pathname === '/api/diagnose') {
        const body = await parseBody(req);
        const {
          attendeeId = null,
          questionId,
          studentAnswer,
          sessionId = null,
          sessionCode = null,
          sessionMode = null
        } = body;
        const question = await getQuestionById(questionId);

        if (!question) {
          return sendJson(res, 404, { error: 'Question not found' });
        }

        const diagnosis = await diagnoseConfusion(question, studentAnswer);

        // Save every evaluated answer (both registered room sessions and Free Practice)
        await recordSubmission({
          attendeeId,
          questionId,
          questionTitle: question.title,
          topic: question.topic,
          misconceptionKey: question.misconception_key,
          sessionId,
          sessionCode,
          sessionMode,
          studentAnswer,
          isCorrect: diagnosis.isCorrect,
          whyConfused: diagnosis.whyConfused,
          score: diagnosis.score
        });

        return sendJson(res, 200, diagnosis);
      }

      // ==========================================
      // STATIC ASSETS & HTML SERVING
      // ==========================================

      if (pathname === '/app.js') {
        const jsPath = path.join(__dirname, 'public/app.js');
        if (fs.existsSync(jsPath)) {
          res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
          return res.end(fs.readFileSync(jsPath));
        }
      }

      // Default HTML page for any non-API route
      const htmlPath = path.join(__dirname, 'public/app.html');
      if (fs.existsSync(htmlPath)) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(fs.readFileSync(htmlPath));
      }

      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    } catch (err) {
      console.error('Server request error:', err);
      if (!res.headersSent) {
        return sendJson(res, 500, { error: err.message || 'Internal Server Error' });
      }
      res.end();
    }
  });

  return server;
}

async function startServer() {
  await connectDb();
  await seedDatabaseIfEmpty();

  const PORT = process.env.PORT || 3000;
  const HOST = '0.0.0.0';
  const server = createServer();

  server.listen(PORT, HOST, () => {
    const storageMode = isUsingMongoDb() ? 'MongoDB (MONGODB_URI)' : 'In-Memory Fallback (No MONGODB_URI)';
    console.log(`\n=================================================`);
    console.log(`🚀 AI Smart Learning System is LIVE!`);
    console.log(`Storage:        ${storageMode}`);
    console.log(`Local Access:   http://localhost:${PORT}`);
    console.log(`Admin Center:   http://localhost:${PORT}/admin`);
    console.log(`=================================================\n`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return server;
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = {
  createServer,
  startServer
};
