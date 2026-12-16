// التحقق من صحة بيانات الفعالية
function isValidEvent(event) {
    return Boolean(
        event &&
        event.title &&
        event.date &&
        event.location
    );
}

module.exports = { isValidEvent };