import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'raah.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      provider TEXT NOT NULL,
      url TEXT NOT NULL,
      track TEXT NOT NULL CHECK(track IN ('coding', 'design', 'data', 'marketing')),
      level TEXT NOT NULL CHECK(level IN ('beginner', 'intermediate', 'job-ready')),
      language TEXT NOT NULL,
      duration TEXT NOT NULL,
      mobile_friendly INTEGER NOT NULL DEFAULT 1,
      has_certificate INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_verified TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      first_name TEXT,
      language_pref TEXT NOT NULL DEFAULT 'en',
      pre_q1 INTEGER NOT NULL,
      pre_q2 INTEGER NOT NULL,
      pre_q3 INTEGER NOT NULL,
      education_level TEXT,
      interest TEXT,
      basics_computer INTEGER,
      basics_english INTEGER,
      basics_math INTEGER,
      weekly_hours INTEGER,
      device_access TEXT,
      internet_quality TEXT,
      assigned_track TEXT,
      assigned_level TEXT,
      week_count INTEGER,
      wizard_completed INTEGER NOT NULL DEFAULT 0,
      roadmap_generated INTEGER NOT NULL DEFAULT 0,
      roadmap_source TEXT,
      roadmap_json TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL UNIQUE,
      post_q1 INTEGER NOT NULL,
      post_q2 INTEGER NOT NULL,
      post_q3 INTEGER NOT NULL,
      helpful INTEGER NOT NULL,
      comment TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS admin_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

initSchema();
