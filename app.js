const API_URL = '/api';

// جلب الفعاليات وعرضها
async function loadEvents() {
    try {
        const response = await fetch(`${API_URL}/events`);
        const events = await response.json();

        // تعبئة قائمة الفعاليات في نموذج تسجيل المشاركين
const eventSelect = document.getElementById('participantEvent');

if (eventSelect) {
    eventSelect.innerHTML = '<option value="">اختر الفعالية</option>';

    events.forEach(event => {
        const option = document.createElement('option');
        option.value = event.id;
        option.textContent = event.title;
        eventSelect.appendChild(option);
    });
}

        const tableBody = document.getElementById('eventsTableBody');
        tableBody.innerHTML = '';

        events.forEach(event => {
            const row = document.createElement('tr');

            row.innerHTML = `
    <td>${event.title}</td>
    <td>${event.date}</td>
    <td>${event.location}</td>
    <td>${event.status}</td>
    <td>
        <button onclick="editEvent(${event.id})">تعديل</button>
        <button onclick="deleteEvent(${event.id})">حذف</button>
    </td>
`;

            tableBody.appendChild(row);
        });

        // تحديث إجمالي الفعاليات
        document.getElementById('totalEvents').textContent = events.length;

        // تحديث عدد الفعاليات القادمة
        const today = new Date().toISOString().split('T')[0];

        const upcoming = events.filter(event => event.date >= today);

        document.getElementById('upcomingEvents').textContent = upcoming.length;

    } catch (error) {
        console.error('Error loading events:', error);
    }
}

// جلب المشاركين وعرضهم في الجدول
async function loadParticipants() {
    try {
        const response = await fetch(`${API_URL}/participants`);
        const participants = await response.json();

        // تحديث عدد المشاركين
        document.getElementById('totalParticipants').textContent =
            participants.length;

        // الوصول إلى جدول المشاركين
        const tableBody = document.getElementById('participantsTableBody');

        tableBody.innerHTML = '';

        // إضافة كل مشارك إلى الجدول
        participants.forEach(participant => {
            const row = document.createElement('tr');

            row.innerHTML = `
                <td>${participant.name}</td>
                <td>${participant.email || 'غير متوفر'}</td>
                <td>${participant.event_title}</td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error('Error loading participants:', error);
    }
}


// تشغيل جلب البيانات عند فتح الصفحة
document.addEventListener('DOMContentLoaded', () => {
    loadEvents();
    loadParticipants();
});

// التنقل بين أقسام لوحة التحكم
const navigationLinks = document.querySelectorAll('sidebar a');

const sections = [
    'statsSection',
    'eventsSection',
    'participantsSection'
];

navigationLinks.forEach(link => {
    link.addEventListener('click', function () {

        const targetId = this.getAttribute('href').substring(1);

        // إخفاء جميع الأقسام
        sections.forEach(sectionId => {
            document.getElementById(sectionId).style.display = 'none';
        });

        // إظهار القسم المطلوب
        const targetSection = document.getElementById(targetId);

        if (targetSection) {
            targetSection.style.display = 'block';
        }

        // تحديث شكل الزر النشط
        navigationLinks.forEach(item => {
            item.classList.remove('active');
        });

        this.classList.add('active');
    });
});

// إضافة فعالية جديدة
document.getElementById('addEventButton').addEventListener('click', async () => {

    const title = document.getElementById('eventTitle').value.trim();
    const date = document.getElementById('eventDate').value;
    const location = document.getElementById('eventLocation').value.trim();
    const status = document.getElementById('eventStatus').value;

    // التحقق من الحقول
    if (!title || !date || !location) {
        alert('يرجى تعبئة جميع الحقول');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                date,
                location,
                status
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || 'حدث خطأ أثناء إضافة الفعالية');
            return;
        }

        alert('تمت إضافة الفعالية بنجاح!');

        // تفريغ الحقول
        document.getElementById('eventTitle').value = '';
        document.getElementById('eventDate').value = '';
        document.getElementById('eventLocation').value = '';

        // تحديث البيانات
        await loadEvents();

    } catch (error) {
        console.error('Error adding event:', error);
        alert('تعذر الاتصال بالسيرفر');
    }

});

// تسجيل مشارك جديد
document.getElementById('addParticipantButton').addEventListener('click', async () => {

    const name = document.getElementById('participantName').value.trim();
    const email = document.getElementById('participantEmail').value.trim();
    const event_id = document.getElementById('participantEvent').value;

    if (!name || !event_id) {
        alert('يرجى إدخال اسم المشارك واختيار الفعالية');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/participants`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                email,
                event_id: Number(event_id)
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || 'حدث خطأ أثناء تسجيل المشارك');
            return;
        }

        alert('تم تسجيل المشارك بنجاح!');

        document.getElementById('participantName').value = '';
        document.getElementById('participantEmail').value = '';
        document.getElementById('participantEvent').value = '';

        await loadParticipants();

    } catch (error) {
        console.error('Error adding participant:', error);
        alert('تعذر الاتصال بالسيرفر');
    }
});

// تعديل فعالية
async function editEvent(id) {

    const newTitle = prompt('أدخل اسم الفعالية الجديد:');

    if (newTitle === null) return;

    const newDate = prompt('أدخل التاريخ الجديد (YYYY-MM-DD):');

    if (newDate === null) return;

    const newLocation = prompt('أدخل المكان الجديد:');

    if (newLocation === null) return;

    const newStatus = prompt('أدخل الحالة (قادمة أو جارية أو منتهية):');

    if (newStatus === null) return;

    try {
        const response = await fetch(`${API_URL}/events/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: newTitle,
                date: newDate,
                location: newLocation,
                status: newStatus
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || 'حدث خطأ أثناء تعديل الفعالية');
            return;
        }

        alert('تم تعديل الفعالية بنجاح!');

        await loadEvents();

    } catch (error) {
        console.error(error);
        alert('تعذر الاتصال بالسيرفر');
    }
}

// حذف فعالية
async function deleteEvent(id) {

    const confirmed = confirm('هل أنت متأكد من حذف هذه الفعالية؟');

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/events/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || 'حدث خطأ أثناء حذف الفعالية');
            return;
        }

        alert('تم حذف الفعالية بنجاح!');

        await loadEvents();

    } catch (error) {
        console.error('Error deleting event:', error);
        alert('تعذر الاتصال بالسيرفر');
    }
}