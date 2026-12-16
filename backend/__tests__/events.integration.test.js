const request = require('supertest');
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const testDbPath = path.join(__dirname, 'test-events.db');

let testDb;
let app;

beforeAll(() => {
    if (fs.existsSync(testDbPath)) {
        fs.unlinkSync(testDbPath);
    }

    testDb = new Database(testDbPath);

    testDb.exec("CREATE TABLE events (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, date TEXT NOT NULL, location TEXT NOT NULL, status TEXT DEFAULT 'قادمة')");

    testDb.exec("CREATE TABLE participants (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT, event_id INTEGER NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (event_id) REFERENCES events(id))");

    process.env.DB_FILE = testDbPath;

    app = require('../server');
});

afterAll(() => {
    const db = require('../database');

    if (db && db.open) {
        db.close();
    }

    if (testDb && testDb.open) {
        testDb.close();
    }

    delete process.env.DB_FILE;

    if (fs.existsSync(testDbPath)) {
        fs.unlinkSync(testDbPath);
    }
});
    test('POST event adds a new event', async () => {
        const response = await request(app)
            .post('/api/events')
            .send({
                title: 'Programming Workshop',
                date: '2026-12-20',
                location: 'University',
                status: 'قادمة'
            });

        expect(response.status).toBe(201);
        expect(response.body.id).toBeDefined();
    });

    test('POST event rejects missing data', async () => {
        const response = await request(app)
            .post('/api/events')
            .send({
                title: '',
                date: '2026-12-20',
                location: 'University'
            });

        expect(response.status).toBe(400);
    });

