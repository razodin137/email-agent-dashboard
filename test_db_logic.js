const { db, initDb } = require('./db');
initDb();

// Test User
const email = 'test_user@example.com';
db.prepare('DELETE FROM users WHERE email = ?').run(email);

console.log('Inserting test user...');
const info = db.prepare('INSERT INTO users (email, password_hash, is_paid) VALUES (?, ?, ?)').run(email, 'hash', 0);
const userId = info.lastInsertRowid;

console.log('Inserting allowed emails...');
db.prepare('INSERT INTO user_allowed_emails (user_id, email_address) VALUES (?, ?)').run(userId, 'allowed1@example.com');
db.prepare('INSERT INTO user_allowed_emails (user_id, email_address) VALUES (?, ?)').run(userId, 'allowed2@example.com');

console.log('Reading allowed emails...');
const allowed = db.prepare('SELECT email_address FROM user_allowed_emails WHERE user_id = ?').all(userId);
console.log('Allowed Emails:', allowed);

if (allowed.length === 2 && allowed[0].email_address === 'allowed1@example.com') {
    console.log('SUCCESS: DB logic verification passed.');
} else {
    console.error('FAILURE: DB logic verification failed.');
    process.exit(1);
}

// Cleanup
db.prepare('DELETE FROM users WHERE id = ?').run(userId);
console.log('Cleanup done.');
