const test = require('node:test');
const assert = require('node:assert');
const { getDb, getCollection, resetDb, closeDb, isUsingMongoDb } = require('../src/lib/db');

test('Database Initialization provides collections and falls back gracefully when MONGODB_URI is unset', async () => {
  await resetDb();
  const db = await getDb();

  assert.ok(db.sessions, 'sessions collection should exist');
  assert.ok(db.questions, 'questions collection should exist');
  assert.ok(db.attendees, 'attendees collection should exist');
  assert.ok(db.submissions, 'submissions collection should exist');

  if (!isUsingMongoDb()) {
    assert.strictEqual(db.mode, 'memory');
  } else {
    assert.strictEqual(db.mode, 'mongodb');
  }

  const questionsCol = await getCollection('questions');
  await questionsCol.insertOne({ id: 'db-probe-1', topic: 'Test', prompt: 'P', correct_answer: 'A' });
  const fetched = await questionsCol.findOne({ id: 'db-probe-1' });
  assert.strictEqual(fetched.id, 'db-probe-1');

  await resetDb();
  const countAfterReset = await questionsCol.countDocuments();
  assert.strictEqual(countAfterReset, 0);
  await closeDb();
});
