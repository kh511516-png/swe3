const Database = require('better-sqlite3');
const path = require('path');

// إنشاء قاعدة البيانات
const db = new Database(
    process.env.DB_FILE || path.join(__dirname, 'events.db')
);
// إنشاء جدول الفعاليات
db.prepare(`
    CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        location TEXT NOT NULL,
        status TEXT DEFAULT 'قادمة'
    )
`).run();

// إنشاء جدول المشاركين
db.prepare(`
    CREATE TABLE IF NOT EXISTS participants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        event_id INTEGER NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id)
    )
`).run();

console.log('Database connected successfully!');

module.exports = db;