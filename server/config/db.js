const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const DB_PATH = path.join(__dirname, '../../database.sqlite');
const SCHEMA_PATH = path.join(__dirname, '../../schema.sql');
let db = null;
async function initDB() {
  if (db) return db;
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
    db.run('PRAGMA foreign_keys = ON;');
  } else {
    db = new SQL.Database();
    db.run('PRAGMA foreign_keys = ON;');
    db.run(fs.readFileSync(SCHEMA_PATH, 'utf8'));
    guardarBD();
  }
  return db;
}

function guardarBD() {
  if (db) fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}
function runQuery(sql, params = []) {
  db.run(sql, params);
  guardarBD();
}

function runTransaction(callback) {
  db.run('BEGIN TRANSACTION;');
  try {
    callback((sql, params = []) => db.run(sql, params));
    db.run('COMMIT;');
    guardarBD();
  } catch (error) {
    db.run('ROLLBACK;');
    throw error;
  }
}

module.exports = { initDB, queryAll, runQuery, runTransaction };
