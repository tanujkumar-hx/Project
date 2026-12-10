const { getCollection } = require('./db');
const { TOPICS, getQuestionsByTopic, getAllQuestions, seedDatabaseIfEmpty } = require('./questions');

function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CS-${rand}`;
}

async function createSession({ title, topic, questionLimit = 10, timeLimitMinutes = 30, mode = 'practice', customQuestions = null }) {
  const sessionsCol = await getCollection('sessions');
  const id = `sess-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const code = generateSessionCode();
  const limitNum = Number(questionLimit);

  let selectedQuestions = [];
  if (customQuestions && Array.isArray(customQuestions) && customQuestions.length > 0) {
    selectedQuestions = customQuestions;
  } else if (topic && topic !== 'All Topics') {
    selectedQuestions = await getQuestionsByTopic(topic, limitNum);
  } else {
    selectedQuestions = (await getAllQuestions()).slice(0, limitNum);
  }

  const session = {
    id,
    code,
    title: title || `${topic} Assessment`,
    topic: topic || 'All Topics',
    question_limit: limitNum,
    time_limit_minutes: Number(timeLimitMinutes),
    mode: mode || 'practice',
    question_ids: selectedQuestions.map(q => q.id),
    created_at: new Date().toISOString()
  };

  await sessionsCol.insertOne({ ...session });
  return session;
}

async function getSessionByCode(code) {
  if (!code) return null;
  const cleanCode = code.trim().toUpperCase();
  const sessionsCol = await getCollection('sessions');
  return await sessionsCol.findOne({ code: cleanCode }, { projection: { _id: 0 } });
}

async function getSessionById(id) {
  if (!id) return null;
  const sessionsCol = await getCollection('sessions');
  return await sessionsCol.findOne({ id }, { projection: { _id: 0 } });
}

async function getAllSessions() {
  const sessionsCol = await getCollection('sessions');
  return await sessionsCol.find({}, { projection: { _id: 0 } }).sort({ created_at: -1 }).toArray();
}

async function joinSession(code, studentName) {
  const session = await getSessionByCode(code);
  if (!session) {
    throw new Error(`Session with code "${code}" not found.`);
  }

  const attendeesCol = await getCollection('attendees');
  const attendee = {
    id: `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    session_id: session.id,
    student_name: (studentName || 'Student').trim(),
    status: 'in_progress',
    score: 0,
    answered_count: 0,
    joined_at: new Date().toISOString(),
    completed_at: null
  };

  await attendeesCol.insertOne({ ...attendee });
  return attendee;
}

async function recordSubmission({
  attendeeId = null,
  questionId,
  questionTitle = '',
  topic = '',
  misconceptionKey = '',
  sessionId = null,
  sessionCode = null,
  sessionMode = null,
  studentAnswer,
  isCorrect,
  whyConfused,
  score = 0
}) {
  const [attendeesCol, sessionsCol, questionsCol, submissionsCol] = await Promise.all([
    getCollection('attendees'),
    getCollection('sessions'),
    getCollection('questions'),
    getCollection('submissions')
  ]);

  const attendee = attendeeId
    ? await attendeesCol.findOne({ id: attendeeId }, { projection: { _id: 0 } })
    : null;

  const resolvedSessionIdLookup = (attendee && attendee.session_id) || sessionId || null;
  const session = resolvedSessionIdLookup
    ? await sessionsCol.findOne({ id: resolvedSessionIdLookup }, { projection: { _id: 0 } })
    : null;

  const question = (!topic || !questionTitle || !misconceptionKey) && questionId
    ? await questionsCol.findOne({ id: questionId }, { projection: { _id: 0 } })
    : null;

  const resolvedTopic = topic || (question && question.topic) || (session && session.topic) || 'General';
  const resolvedTitle = questionTitle || (question && question.title) || questionId || 'Question Attempt';
  const resolvedMisconceptionKey = misconceptionKey || (question && question.misconception_key) || '';
  const resolvedSessionId = (session && session.id) || sessionId || 'free-practice';
  const resolvedSessionCode = (session && session.code) || sessionCode || 'PRACTICE';
  const resolvedSessionMode = (session && session.mode) || sessionMode || 'practice';

  const submission = {
    id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    attendee_id: attendee ? attendee.id : (attendeeId || null),
    session_id: resolvedSessionId,
    session_code: resolvedSessionCode,
    session_mode: resolvedSessionMode,
    question_id: questionId,
    question_title: resolvedTitle,
    topic: resolvedTopic,
    student_answer: studentAnswer,
    is_correct: Boolean(isCorrect),
    why_confused: whyConfused || '',
    misconception_key: resolvedMisconceptionKey,
    score: Number(score) || 0,
    created_at: new Date().toISOString()
  };

  await submissionsCol.insertOne({ ...submission });

  // Update attendee aggregate stats when tied to a registered session attendee
  if (attendee) {
    const attendeeSubmissions = await submissionsCol
      .find({ attendee_id: attendee.id }, { projection: { _id: 0 } })
      .toArray();
    const answeredCount = attendeeSubmissions.length;
    const totalScore = attendeeSubmissions.reduce((sum, s) => sum + (Number(s.score) || 0), 0);
    const avgScore = answeredCount > 0 ? Math.round(totalScore / answeredCount) : 0;

    await attendeesCol.updateOne(
      { id: attendee.id },
      { $set: { answered_count: answeredCount, score: avgScore } }
    );
  }

  return submission;
}

async function getSessionRoster(sessionId) {
  const attendeesCol = await getCollection('attendees');
  const attendees = await attendeesCol
    .find({ session_id: sessionId }, { projection: { _id: 0 } })
    .toArray();

  if (attendees.length === 0) return [];

  const submissionsCol = await getCollection('submissions');
  const attendeeIds = attendees.map(a => a.id);
  const allSubs = await submissionsCol
    .find({ attendee_id: { $in: attendeeIds } }, { projection: { _id: 0 } })
    .toArray();

  const subsByAttendee = new Map();
  for (const sub of allSubs) {
    if (!subsByAttendee.has(sub.attendee_id)) {
      subsByAttendee.set(sub.attendee_id, []);
    }
    subsByAttendee.get(sub.attendee_id).push(sub);
  }

  return attendees.map(att => {
    const subs = subsByAttendee.get(att.id) || [];
    const incorrect = subs.filter(s => !s.is_correct);
    const lastMisconception = incorrect.length > 0 ? incorrect[incorrect.length - 1].why_confused : 'Mastery clean';

    return {
      ...att,
      submissions: subs,
      last_misconception: lastMisconception
    };
  });
}

async function getAttendeeById(attendeeId) {
  if (!attendeeId) return null;
  const attendeesCol = await getCollection('attendees');
  return await attendeesCol.findOne({ id: attendeeId }, { projection: { _id: 0 } });
}

async function completeSessionForAttendee(attendeeId) {
  const attendeesCol = await getCollection('attendees');
  const completedAt = new Date().toISOString();
  await attendeesCol.updateOne(
    { id: attendeeId },
    { $set: { status: 'completed', completed_at: completedAt } }
  );
  return await getAttendeeById(attendeeId);
}

async function getPerformanceAnalytics() {
  await seedDatabaseIfEmpty();

  const [questionsCol, sessionsCol, attendeesCol, submissionsCol] = await Promise.all([
    getCollection('questions'),
    getCollection('sessions'),
    getCollection('attendees'),
    getCollection('submissions')
  ]);

  const [questions, sessions, attendees, submissions] = await Promise.all([
    questionsCol.find({}, { projection: { _id: 0 } }).toArray(),
    sessionsCol.find({}, { projection: { _id: 0 } }).toArray(),
    attendeesCol.find({}, { projection: { _id: 0 } }).toArray(),
    submissionsCol.find({}, { projection: { _id: 0 } }).toArray()
  ]);

  const questionById = new Map(questions.map(q => [q.id, q]));
  const sessionById = new Map(sessions.map(s => [s.id, s]));
  const attendeeById = new Map(attendees.map(a => [a.id, a]));
  const canonicalTopicMap = new Map(TOPICS.map(t => [t.toLowerCase(), t]));

  const topicBuckets = new Map();
  for (const topic of TOPICS) {
    topicBuckets.set(topic, {
      topic,
      attempts: 0,
      correctCount: 0,
      scoreSum: 0,
      sessionCount: 0
    });
  }

  for (const sess of sessions) {
    const resolvedSessTopic = sess.topic
      ? canonicalTopicMap.get(String(sess.topic).trim().toLowerCase()) || sess.topic
      : null;
    if (resolvedSessTopic && topicBuckets.has(resolvedSessTopic)) {
      topicBuckets.get(resolvedSessTopic).sessionCount += 1;
    }
  }

  const misconceptionMap = new Map();
  let totalCorrect = 0;

  for (const sub of submissions) {
    const q = questionById.get(sub.question_id);
    const att = sub.attendee_id ? attendeeById.get(sub.attendee_id) : null;
    const sess = (sub.session_id && sessionById.get(sub.session_id))
      || (att ? sessionById.get(att.session_id) : null);
    const rawTopic = sub.topic || (q && q.topic) || (sess && sess.topic) || 'General';
    const topic = canonicalTopicMap.get(String(rawTopic).trim().toLowerCase()) || rawTopic;

    const isCorrect = typeof sub.is_correct === 'boolean'
      ? sub.is_correct
      : typeof sub.isCorrect === 'boolean'
        ? sub.isCorrect
        : Number(sub.score) >= 60;

    if (isCorrect) {
      totalCorrect += 1;
    }

    if (topicBuckets.has(topic)) {
      const bucket = topicBuckets.get(topic);
      bucket.attempts += 1;
      if (isCorrect) bucket.correctCount += 1;
      bucket.scoreSum += Number(sub.score) || 0;
    }

    if (!isCorrect) {
      const message = sub.misconception_key || (q && q.misconception_key) || sub.why_confused || 'Conceptual misunderstanding detected';
      const title = sub.question_title || (q && q.title) || sub.question_id || 'Question Attempt';
      const key = `${topic}::${title}::${message}`;
      const existing = misconceptionMap.get(key);
      if (existing) {
        existing.count += 1;
        if (sub.created_at && sub.created_at > existing.lastSeen) {
          existing.lastSeen = sub.created_at;
        }
      } else {
        misconceptionMap.set(key, {
          topic,
          questionId: sub.question_id,
          questionTitle: title,
          misconception: message,
          sampleDetail: sub.why_confused || message,
          count: 1,
          lastSeen: sub.created_at || new Date().toISOString()
        });
      }
    }
  }

  const domainStats = TOPICS.map(topic => {
    const b = topicBuckets.get(topic);
    const accuracy = b.attempts > 0 ? Math.round((b.correctCount / b.attempts) * 100) : 0;
    const avgScore = b.attempts > 0 ? Math.round(b.scoreSum / b.attempts) : 0;
    return {
      topic: b.topic,
      attempts: b.attempts,
      correctCount: b.correctCount,
      accuracy,
      avgScore,
      sessionCount: b.sessionCount
    };
  });

  const topMisconceptions = Array.from(misconceptionMap.values())
    .sort((a, b) => b.count - a.count || (b.lastSeen > a.lastSeen ? 1 : -1))
    .slice(0, 10);

  return {
    summary: {
      totalSessions: sessions.length,
      totalAttendees: attendees.length,
      totalSubmissions: submissions.length,
      totalCorrect,
      overallAccuracy: submissions.length > 0 ? Math.round((totalCorrect / submissions.length) * 100) : 0
    },
    domainStats,
    topMisconceptions
  };
}

module.exports = {
  createSession,
  getSessionByCode,
  getSessionById,
  getAllSessions,
  joinSession,
  recordSubmission,
  getSessionRoster,
  getAttendeeById,
  completeSessionForAttendee,
  getPerformanceAnalytics
};
