const { isValidEvent } = require('../validation');

describe('Event Validation Tests', () => {

    test('should return true for valid event', () => {
        const event = {
            title: 'Programming Workshop',
            date: '2026-12-20',
            location: 'University'
        };

        expect(isValidEvent(event)).toBe(true);
    });

    test('should return false when title is missing', () => {
        const event = {
            date: '2026-12-20',
            location: 'University'
        };

        expect(isValidEvent(event)).toBe(false);
    });

});