const COLLECTION_NAMES = ['sessions', 'questions', 'attendees', 'submissions'];

let mongoClient = null;
let mongoDb = null;
let connectPromise = null;
let loggedFallbackNotice = false;

const memoryStore = {
  sessions: [],
  questions: [],
  attendees: [],
  submissions: []
};

function cloneDoc(doc) {
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    const value = doc[key];
    if (condition && typeof condition === 'object' && !(condition instanceof RegExp) && !Array.isArray(condition)) {
      if (condition.$regex !== undefined) {
        const regex = condition.$regex instanceof RegExp
          ? condition.$regex
          : new RegExp(condition.$regex, condition.$options || '');
        if (!regex.test(String(value ?? ''))) return false;
        continue;
      }
      if (Array.isArray(condition.$in)) {
        if (!condition.$in.includes(value)) return false;
        continue;
      }
    }
    if (value !== condition) return false;
  }
  return true;
}

function applyProjection(doc, projection) {
  const copy = cloneDoc(doc);
  if (!copy || !projection) return copy;
  const includeKeys = Object.entries(projection)
    .filter(([, v]) => v === 1)
    .map(([k]) => k);

  if (includeKeys.length > 0) {
    const projected = {};
    for (const key of includeKeys) {
      if (key in copy) projected[key] = copy[key];
    }
    return projected;
  }

  for (const [k, v] of Object.entries(projection)) {
    if (v === 0) delete copy[k];
  }
  return copy;
}

function createMemoryCollection(name) {
  const getRows = () => memoryStore[name];

  return {
    find(filter = {}, options = {}) {
      let sortSpec = null;
      let limitCount = null;
      let projSpec = options.projection || null;

      const cursor = {
        sort(spec) {
          sortSpec = spec;
          return cursor;
        },
        limit(count) {
          limitCount = count;
          return cursor;
        },
        project(spec) {
          projSpec = spec;
          return cursor;
        },
        async toArray() {
          let results = getRows().filter(doc => matchesFilter(doc, filter));
          if (sortSpec) {
            const entries = Object.entries(sortSpec);
            results = [...results].sort((a, b) => {
              for (const [field, dir] of entries) {
                if (a[field] === b[field]) continue;
                if (a[field] < b[field]) return dir < 0 ? 1 : -1;
                return dir < 0 ? -1 : 1;
              }
              return 0;
            });
          }
          if (typeof limitCount === 'number' && limitCount > 0) {
            results = results.slice(0, limitCount);
          }
          return results.map(doc => applyProjection(doc, projSpec));
        }
      };

      return cursor;
    },

    async findOne(filter = {}, options = {}) {
      const match = getRows().find(doc => matchesFilter(doc, filter));
      return match ? applyProjection(match, options.projection) : null;
    },

    async insertOne(doc) {
      const toInsert = cloneDoc(doc);
      getRows().push(toInsert);
      return { acknowledged: true, insertedId: toInsert.id || null };
    },

    async insertMany(docs) {
      const rows = getRows();
      for (const doc of docs) {
        rows.push(cloneDoc(doc));
      }
      return { acknowledged: true, insertedCount: docs.length };
    },

    async updateOne(filter, update) {
      const target = getRows().find(doc => matchesFilter(doc, filter));
      if (!target) {
        return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };
      }
      if (update && update.$set) {
        Object.assign(target, cloneDoc(update.$set));
      }
      return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
    },

    async deleteMany(filter = {}) {
      const rows = getRows();
      if (!filter || Object.keys(filter).length === 0) {
        const deletedCount = rows.length;
        memoryStore[name] = [];
        return { acknowledged: true, deletedCount };
      }
      const kept = rows.filter(doc => !matchesFilter(doc, filter));
      const deletedCount = rows.length - kept.length;
      memoryStore[name] = kept;
      return { acknowledged: true, deletedCount };
    },

    async countDocuments(filter = {}) {
      if (!filter || Object.keys(filter).length === 0) {
        return getRows().length;
      }
      return getRows().filter(doc => matchesFilter(doc, filter)).length;
    },

    async createIndex() {
      return 'memory_index';
    }
  };
}

function isUsingMongoDb() {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('questions').createIndex({ id: 1 }, { unique: true }),
    db.collection('questions').createIndex({ topic: 1 }),
    db.collection('sessions').createIndex({ id: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ code: 1 }, { unique: true }),
    db.collection('attendees').createIndex({ id: 1 }, { unique: true }),
    db.collection('attendees').createIndex({ session_id: 1 }),
    db.collection('submissions').createIndex({ attendee_id: 1 }),
    db.collection('submissions').createIndex({ topic: 1 }),
    db.collection('submissions').createIndex({ session_id: 1 })
  ]).catch(() => {});
}

async function connectDb() {
  if (!isUsingMongoDb()) {
    if (!loggedFallbackNotice && process.env.NODE_ENV !== 'test') {
      loggedFallbackNotice = true;
      console.warn('[db] MONGODB_URI is not set — running with in-memory fallback store.');
    }
    return { mode: 'memory', db: null };
  }

  if (mongoDb) {
    return { mode: 'mongodb', db: mongoDb };
  }

  if (!connectPromise) {
    connectPromise = (async () => {
      const { MongoClient } = require('mongodb');
      const uri = process.env.MONGODB_URI.trim();
      const client = new MongoClient(uri);
      await client.connect();
      const dbName = process.env.MONGODB_DB_NAME ? process.env.MONGODB_DB_NAME.trim() : undefined;
      const db = dbName ? client.db(dbName) : client.db();
      await ensureIndexes(db);
      mongoClient = client;
      mongoDb = db;
      return { mode: 'mongodb', db: mongoDb };
    })().catch((err) => {
      connectPromise = null;
      throw err;
    });
  }

  return connectPromise;
}

async function getCollection(name) {
  if (!COLLECTION_NAMES.includes(name)) {
    throw new Error(`Unknown collection "${name}"`);
  }
  const { mode, db } = await connectDb();
  if (mode === 'mongodb') {
    return db.collection(name);
  }
  return createMemoryCollection(name);
}

async function getDb() {
  const { mode, db } = await connectDb();
  return {
    mode,
    db,
    collection: (name) => (mode === 'mongodb' ? db.collection(name) : createMemoryCollection(name)),
    sessions: mode === 'mongodb' ? db.collection('sessions') : createMemoryCollection('sessions'),
    questions: mode === 'mongodb' ? db.collection('questions') : createMemoryCollection('questions'),
    attendees: mode === 'mongodb' ? db.collection('attendees') : createMemoryCollection('attendees'),
    submissions: mode === 'mongodb' ? db.collection('submissions') : createMemoryCollection('submissions')
  };
}

async function resetDb() {
  if (isUsingMongoDb()) {
    const { db } = await connectDb();
    await Promise.all(COLLECTION_NAMES.map(name => db.collection(name).deleteMany({})));
    return;
  }
  for (const name of COLLECTION_NAMES) {
    memoryStore[name] = [];
  }
}

async function closeDb() {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    mongoDb = null;
    connectPromise = null;
  }
}

module.exports = {
  COLLECTION_NAMES,
  isUsingMongoDb,
  connectDb,
  getCollection,
  getDb,
  resetDb,
  closeDb
};
