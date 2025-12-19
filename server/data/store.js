const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_PATH = path.join(__dirname, 'equipment.json');

let writeQueue = Promise.resolve();

async function readDb() {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const db = JSON.parse(raw || '{}');
    if (!db.equipment || !Array.isArray(db.equipment)) {
      return { equipment: [] };
    }
    return db;
  } catch (err) {
    if (err.code === 'ENOENT') {
      return { equipment: [] };
    }
    throw err;
  }
}

async function writeDb(db) {
  await fs.writeFile(DATA_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function enqueueWrite(fn) {
  // Serialize writes to avoid JSON corruption under concurrent requests
  writeQueue = writeQueue.then(fn, fn);
  return writeQueue;
}

async function getAll() {
  const db = await readDb();
  return db.equipment;
}

async function add(item) {
  return enqueueWrite(async () => {
    const db = await readDb();
    const newItem = { id: crypto.randomUUID(), ...item };
    db.equipment.push(newItem);
    await writeDb(db);
    return newItem;
  });
}

async function update(id, item) {
  return enqueueWrite(async () => {
    const db = await readDb();
    const idx = db.equipment.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated = { ...db.equipment[idx], ...item, id };
    db.equipment[idx] = updated;
    await writeDb(db);
    return updated;
  });
}

async function remove(id) {
  return enqueueWrite(async () => {
    const db = await readDb();
    const before = db.equipment.length;
    db.equipment = db.equipment.filter((e) => e.id !== id);
    const deleted = db.equipment.length !== before;
    if (deleted) {
      await writeDb(db);
    }
    return deleted;
  });
}

module.exports = {
  getAll,
  add,
  update,
  remove,
};
