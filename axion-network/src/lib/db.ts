import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const file = process.env.DATABASE_PATH ?? './data/axion.db';
fs.mkdirSync(path.dirname(file), { recursive: true });
export const db = new Database(file);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS facilities(id INTEGER PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, city TEXT NOT NULL, phone TEXT, lat REAL, lng REAL, beds_total INTEGER NOT NULL DEFAULT 0, beds_free INTEGER NOT NULL DEFAULT 0, emergency INTEGER NOT NULL DEFAULT 0, services TEXT NOT NULL DEFAULT '{}', updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL, facility_id INTEGER REFERENCES facilities(id), password_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS referrals(id INTEGER PRIMARY KEY, patient_ref TEXT NOT NULL, patient_name TEXT NOT NULL, age INTEGER NOT NULL, from_facility INTEGER NOT NULL REFERENCES facilities(id), to_facility INTEGER NOT NULL REFERENCES facilities(id), service TEXT NOT NULL, priority TEXT NOT NULL, status TEXT NOT NULL, summary TEXT NOT NULL, reason TEXT NOT NULL, reject_reason TEXT, score INTEGER, created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS referral_events(id INTEGER PRIMARY KEY, referral_id INTEGER NOT NULL REFERENCES referrals(id) ON DELETE CASCADE, status TEXT NOT NULL, by_name TEXT NOT NULL, note TEXT, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, actor TEXT NOT NULL, action TEXT NOT NULL);
`);
export const audit = (actor: string, action: string) => db.prepare('INSERT INTO audit(actor,action) VALUES(?,?)').run(actor, action);
