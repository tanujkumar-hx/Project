const test = require('node:test');
const assert = require('node:assert');
const { resetDb, closeDb } = require('../src/lib/db');
const {
  seedDatabaseIfEmpty,
  getTopics,
  getQuestionsByTopic,
  getQuestionById,
  getAllQuestions,
  addCustomQuestion
} = require('../src/lib/questions');

test('Questions Engine seeds and queries questions across 12 CS & BCA topics', async () => {
  await resetDb();
  await seedDatabaseIfEmpty();

  const topics = getTopics();
  assert.strictEqual(topics.length, 12, 'Should have 12 CS & BCA topics');
  assert.ok(topics.includes('Operating Systems'));
  assert.ok(topics.includes('Data Structures & Algorithms'));
  assert.ok(topics.includes('Database Management Systems (DBMS)'));
  assert.ok(topics.includes('Computer Networks'));
  assert.ok(topics.includes('OOP & System Design'));
  assert.ok(topics.includes('Web & Full Stack Systems'));
  assert.ok(topics.includes('Software Engineering'));
  assert.ok(topics.includes('Web Programming'));
  assert.ok(topics.includes('Data Analytics'));
  assert.ok(topics.includes('Cryptography & Network Security'));
  assert.ok(topics.includes('Computer Organization & Architecture'));
  assert.ok(topics.includes('Programming in C & Python'));

  const all = await getAllQuestions();
  assert.ok(all.length >= 120, `Should seed 120+ questions, got ${all.length}`);

  // Calling seedDatabaseIfEmpty again must be idempotent
  await seedDatabaseIfEmpty();
  const allAfterReSeed = await getAllQuestions();
  assert.strictEqual(allAfterReSeed.length, all.length);

  const osQs = await getQuestionsByTopic('Operating Systems', 5);
  assert.strictEqual(osQs.length, 5);
  assert.ok(osQs[0].misconception_key, 'Question should have a misconception key');
  assert.ok(osQs[0].core_concept, 'Question should have a core concept explanation');

  const cryptoQs = await getQuestionsByTopic('Cryptography & Network Security', 10);
  assert.strictEqual(cryptoQs.length, 10);

  const single = await getQuestionById(osQs[0].id);
  assert.strictEqual(single.id, osQs[0].id);

  const custom = await addCustomQuestion({
    topic: 'Software Engineering',
    prompt: 'What is cohesion?',
    correct_answer: 'Focus within a module'
  });
  assert.ok(custom.id);
  const fetchedCustom = await getQuestionById(custom.id);
  assert.strictEqual(fetchedCustom.prompt, 'What is cohesion?');

  await closeDb();
});
