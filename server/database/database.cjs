const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../clockwork.db');
let db;

async function initDB() {
    const SQL = await initSqlJs();

    if (fs.existsSync(DB_PATH)) {
        const fileBuffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(fileBuffer);
        console.log('Loaded existing database from', DB_PATH);
    } else {
        db = new SQL.Database();
        console.log('Created new database at', DB_PATH);
    }

    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            name         TEXT    NOT NULL,
            life_stage   TEXT    NOT NULL,
            role_q1      TEXT,
            role_q2      TEXT,
            medicine_time TEXT,
            work_start   TEXT,
            work_end     TEXT,
            wake_time    TEXT    NOT NULL,
            bedtime      TEXT    NOT NULL,
            peak_hours   TEXT    NOT NULL,
            work_hours   INTEGER DEFAULT 0,
            exercise     TEXT    NOT NULL,
            top_priority TEXT    NOT NULL,
            habit        TEXT    NOT NULL,
            day_end_time TEXT    NOT NULL,
            created_at   TEXT    DEFAULT (datetime('now'))
        )
    `);

    const migrations = [
        `ALTER TABLE users ADD COLUMN role_q1 TEXT`,
        `ALTER TABLE users ADD COLUMN role_q2 TEXT`,
        `ALTER TABLE users ADD COLUMN medicine_time TEXT`,
        `ALTER TABLE users ADD COLUMN work_start TEXT`,
        `ALTER TABLE users ADD COLUMN work_end TEXT`
    ];
    for (const m of migrations) {
        try { db.run(m); } catch (e) { /* Column already exists */ }
    }

    saveDB();
    console.log('Table ready');
    return db;
}

function saveDB() {
    if (!db) return;
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
}

function getDB() {
    return db;
}

module.exports = { initDB, saveDB, getDB };
