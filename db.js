const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve(__dirname, 'email_agent.db');
const db = new Database(dbPath);

// Initialize database schema
const initDb = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            is_paid BOOLEAN DEFAULT 0,
            monthly_limit INTEGER DEFAULT 100,
            emails_sent_this_month INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `).run();

    db.prepare(`
        CREATE TABLE IF NOT EXISTS user_allowed_emails (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            email_address TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        )
    `).run();

    console.log('Database initialized');
};

module.exports = {
    db,
    initDb
};
