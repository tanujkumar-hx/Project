const { getCollection } = require('./db');
const { getQuestionsByTopic, getAllQuestions } = require('./questions');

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

async function recordSubmission({ attendeeId, questionId, studentAnswer, isCorrect, whyConfused, score = 0 }) {
  const attendeesCol = await getCollection('attendees');
  const attendee = await attendeesCol.findOne({ id: attendeeId }, { projection: { _id: 0 } });
  if (!attendee) {
    throw new Error(`Attendee ${attendeeId} not found.`);
  }

  const submissionsCol = await getCollection('submissions');
  const submission = {
    id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    attendee_id: attendeeId,
    question_id: questionId,
    student_answer: studentAnswer,
    is_correct: Boolean(isCorrect),
    why_confused: whyConfused || '',
    score: Number(score),
    created_at: new Date().toISOString()
  };

  await submissionsCol.insertOne({ ...submission });

  // Update attendee aggregate stats
  const attendeeSubmissions = await submissionsCol
    .find({ attendee_id: attendeeId }, { projection: { _id: 0 } })
    .toArray();
  const answeredCount = attendeeSubmissions.length;
  const totalScore = attendeeSubmissions.reduce((sum, s) => sum + s.score, 0);
  const avgScore = answeredCount > 0 ? Math.round(totalScore / answeredCount) : 0;

  await attendeesCol.updateOne(
    { id: attendeeId },
    { $set: { answered_count: answeredCount, score: avgScore } }
  );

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

module.exports = {
  createSession,
  getSessionByCode,
  getSessionById,
  getAllSessions,
  joinSession,
  recordSubmission,
  getSessionRoster,
  getAttendeeById,
  completeSessionForAttendee
};
