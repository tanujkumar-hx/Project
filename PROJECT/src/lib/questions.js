const { getCollection } = require('./db');
const { SEED_QUESTIONS } = require('./seed-questions');

const TOPICS = [
  'Data Structures & Algorithms',
  'Operating Systems',
  'Database Management Systems (DBMS)',
  'Computer Networks',
  'OOP & System Design',
  'Web & Full Stack Systems',
  'Software Engineering',
  'Web Programming',
  'Data Analytics',
  'Cryptography & Network Security',
  'Computer Organization & Architecture',
  'Programming in C & Python'
];

let seedInFlightPromise = null;

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function seedDatabaseIfEmpty() {
  if (seedInFlightPromise) {
    return seedInFlightPromise;
  }

  seedInFlightPromise = (async () => {
    const col = await getCollection('questions');
    const existingCount = await col.countDocuments();

    if (existingCount === 0) {
      await col.insertMany(SEED_QUESTIONS.map(q => ({ ...q })));
      return;
    }

    // Merge any newly added seed questions into existing databases without overwriting user custom questions
    const existingDocs = await col.find({}, { projection: { id: 1, _id: 0 } }).toArray();
    const existingIds = new Set(existingDocs.map(q => q.id));
    const missingSeeds = SEED_QUESTIONS.filter(q => !existingIds.has(q.id));
    if (missingSeeds.length > 0) {
      await col.insertMany(missingSeeds.map(q => ({ ...q })));
    }
  })().finally(() => {
    seedInFlightPromise = null;
  });

  return seedInFlightPromise;
}

function getTopics() {
  return TOPICS;
}

async function getAllQuestions() {
  await seedDatabaseIfEmpty();
  const col = await getCollection('questions');
  return await col.find({}, { projection: { _id: 0 } }).toArray();
}

async function getQuestionsByTopic(topic, limit = null) {
  await seedDatabaseIfEmpty();
  const col = await getCollection('questions');
  const filter = {
    topic: { $regex: `^${escapeRegExp(topic)}$`, $options: 'i' }
  };
  let cursor = col.find(filter, { projection: { _id: 0 } });
  if (limit && Number.isInteger(limit) && limit > 0) {
    cursor = cursor.limit(limit);
  }
  return await cursor.toArray();
}

async function getQuestionById(id) {
  await seedDatabaseIfEmpty();
  const col = await getCollection('questions');
  return await col.findOne({ id }, { projection: { _id: 0 } });
}

async function getQuestionsByIds(ids = []) {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  await seedDatabaseIfEmpty();
  const col = await getCollection('questions');
  const docs = await col.find({ id: { $in: ids } }, { projection: { _id: 0 } }).toArray();
  const byId = new Map(docs.map(q => [q.id, q]));
  return ids.map(id => byId.get(id)).filter(Boolean);
}

async function addCustomQuestion(questionData) {
  await seedDatabaseIfEmpty();
  const col = await getCollection('questions');
  const newQuestion = {
    id: questionData.id || `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    topic: questionData.topic,
    type: questionData.type || 'mcq',
    title: questionData.title || 'Custom Question',
    prompt: questionData.prompt,
    options: questionData.options || [],
    correct_answer: questionData.correct_answer,
    misconception_key: questionData.misconception_key || '',
    core_concept: questionData.core_concept || '',
    code_snippet: questionData.code_snippet || ''
  };
  await col.insertOne({ ...newQuestion });
  return newQuestion;
}

module.exports = {
  TOPICS,
  seedDatabaseIfEmpty,
  getTopics,
  getAllQuestions,
  getQuestionsByTopic,
  getQuestionById,
  getQuestionsByIds,
  addCustomQuestion
};
