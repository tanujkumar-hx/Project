const test = require('node:test');
const assert = require('node:assert');
const { resetDb } = require('../src/lib/db');
const {
  seedDatabaseIfEmpty,
  getTopics,
  getQuestionsByTopic,
  getQuestionById,
  getAllQuestions
} = require('../src/lib/questions');

test('Questions Engine seeds and queries questions across 12 CS & BCA topics', () => {
  resetDb();
  seedDatabaseIfEmpty();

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

  const all = getAllQuestions();
  assert.ok(all.length >= 120, `Should seed 120+ questions, got ${all.length}`);

  const osQs = getQuestionsByTopic('Operating Systems', 5);
  assert.strictEqual(osQs.length, 5);
  assert.ok(osQs[0].misconception_key, 'Question should have a misconception key');
  assert.ok(osQs[0].core_concept, 'Question should have a core concept explanation');

  const cryptoQs = getQuestionsByTopic('Cryptography & Network Security', 10);
  assert.strictEqual(cryptoQs.length, 10);

  const single = getQuestionById(osQs[0].id);
  assert.strictEqual(single.id, osQs[0].id);
});
