const express = require('express');
const cors = require('cors');
const db = require('./database.js');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

// اختبار تشغيل السيرفر
app.get('/', (req, res) => {
    res.json({
        message: 'Event Management API is running!'
    });
});

// جلب جميع الفعاليات
app.get('/api/events', (req, res) => {
    const events = db.prepare(
        'SELECT * FROM events ORDER BY id DESC'
    ).all();

    res.json(events);
});

// إضافة فعالية جديدة
app.post('/api/events', (req, res) => {
    const { title, date, location, status } = req.body;

    if (!title  |!date  |!location) {
        return res.status(400).json({
            error: 'يرجى تعبئة جميع الحقول'
        });
    }

    const result = db.prepare( `
    INSERT INTO events (title, date, location, status)
    VALUES (?, ?, ?, ?)
`).run(title, date, location, status || 'قادمة');
    res.status(201).json({
        message: 'تمت إضافة الفعالية بنجاح',
        id: result.lastInsertRowid
    });
});

// تعديل فعالية
app.put('/api/events/:id', (req, res) => {
    const { title, date, location, status } = req.body;
    const id = req.params.id;

    if (!title  ||date  ||location || !status) {
        return res.status(400).json({
            error: 'يرجى تعبئة جميع الحقول'
        });
    }

    const result = db.prepare(
        'UPDATE events SET title = ?, date = ?, location = ?, status = ? WHERE id = ?'
    ).run(title, date, location, status, id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'الفعالية غير موجودة'
        });
    }

    res.json({
        message: 'تم تعديل الفعالية بنجاح'
    });
});

// حذف فعالية
app.delete('/api/events/:id', (req, res) => {
    const id = req.params.id;

    const participants = db.prepare(`
        SELECT COUNT(*) AS total
        FROM participants
        WHERE event_id = ?
    `).get(id);

    if (participants.total > 0) {
        return res.status(400).json({
            error: 'لا يمكن حذف الفعالية لوجود مشاركين مسجلين فيها'
        });
    }

    const result = db.prepare(
        'DELETE FROM events WHERE id = ?'
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({
            error: 'الفعالية غير موجودة'
        });
    }

    res.json({
        message: 'تم حذف الفعالية بنجاح'
    });
});

// جلب جميع المشاركين
app.get('/api/participants', (req, res) => {
    const participants = db.prepare(`
        SELECT
            participants.id,
            participants.name,
            participants.email,
            participants.event_id,
            events.title AS event_title
        FROM participants
        JOIN events ON participants.event_id = events.id
        ORDER BY participants.id DESC
    `).all();

    res.json(participants);
});

// إضافة مشارك جديد
app.post('/api/participants', (req, res) => {
    const { name, email, event_id } = req.body;

    if (!name || !event_id) {
        return res.status(400).json({
            error: 'Name and event_id are required'
        });
    }

    const event = db.prepare(
        'SELECT id FROM events WHERE id = ?'
    ).get(event_id);

    if (!event) {
        return res.status(404).json({
            error: 'Event not found'
        });
    }

    const result = db.prepare(`
        INSERT INTO participants (name, email, event_id)
        VALUES (?, ?, ?)
    `).run(name, email || null, event_id);

    res.status(201).json({
        message: 'Participant added successfully',
        id: result.lastInsertRowid
    });
});

// تشغيل السيرفر عند تشغيل الملف مباشرة
if (require.main === module) {
    app.listen(PORT, () => {
 console.log(`Server running at http://localhost:${PORT}`);   });
}

// تصدير التطبيق للاختبارات
module.exports = app;