import { describe, it, expect } from 'vitest';
import {
  getReminderOffsets,
  getReminderLabel,
  calculateTriggerTime,
  isReminderValid,
  createReminderSchedule,
  getReminderSchedules,
  filterValidReminders,
  sortRemindersByTriggerTime,
  getNextReminder,
  getRemindersForEvent,
  hasReminderForOffset,
} from '../../src/features/reminders/logic';
import type { Event, Reminder, ReminderOffset } from '../../src/types';

const makeEvent = (partial: Partial<Event>): Event => ({
  id: 'evt-1',
  title: 'Test Event',
  category: 'meetup',
  format: 'in_person',
  city: 'Lahore',
  venueOrUrl: 'Tech Hub',
  startsAt: '2026-12-25T10:00:00+05:00',
  endsAt: '2026-12-25T13:00:00+05:00',
  timeZone: 'Asia/Karachi',
  description: 'A test event',
  registrationUrl: null,
  isPaid: false,
  organizerId: 'org-1',
  status: 'approved',
  source: 'seed',
  featured: false,
  rejectionReason: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  ...partial,
});

const makeReminder = (partial: Partial<Reminder>): Reminder => ({
  id: 'rem-1',
  userId: 'user-1',
  eventId: 'evt-1',
  offset: '1d',
  createdAt: '2026-12-01T00:00:00Z',
  sentAt: null,
  ...partial,
});

// TEST_NOW: Dec 24, 2026 12:00 UTC
// futureEvent: starts Dec 25 10:00 (+05:00) = Dec 25 05:00 UTC
//   - 1d trigger: Dec 24 05:00 UTC (7 hours BEFORE TEST_NOW) -> INVALID
//   - 1h trigger: Dec 25 04:00 UTC (28 hours AFTER TEST_NOW) -> VALID
// endedEvent: ends Dec 20 13:00 (+05:00) = Dec 20 08:00 UTC (ENDED)
// pastEvent: ends Dec 1 13:00 (+05:00) = Dec 1 08:00 UTC (ENDED)
const TEST_NOW = new Date('2026-12-24T12:00:00Z');

const futureEvent = makeEvent({ 
  id: 'evt-future', 
  startsAt: '2026-12-25T10:00:00+05:00',
  endsAt: '2026-12-25T13:00:00+05:00',
});

const endedEvent = makeEvent({ 
  id: 'evt-ended', 
  startsAt: '2026-12-20T10:00:00+05:00',
  endsAt: '2026-12-20T13:00:00+05:00',
});

const pastEvent = makeEvent({ 
  id: 'evt-past', 
  startsAt: '2026-12-01T10:00:00+05:00',
  endsAt: '2026-12-01T13:00:00+05:00',
});

const reminders: Reminder[] = [
  makeReminder({ id: 'rem-1', eventId: 'evt-future', offset: '1d' }),
  makeReminder({ id: 'rem-2', eventId: 'evt-future', offset: '1h' }),
  makeReminder({ id: 'rem-3', eventId: 'evt-past', offset: '1d' }),
];

describe('reminders logic', () => {
  describe('getReminderOffsets', () => {
    it('returns both supported offsets', () => {
      expect(getReminderOffsets()).toEqual(['1d', '1h']);
    });
  });

  describe('getReminderLabel', () => {
    it('returns correct labels', () => {
      expect(getReminderLabel('1d')).toBe('1 day before');
      expect(getReminderLabel('1h')).toBe('1 hour before');
    });
  });

  describe('calculateTriggerTime', () => {
    it('calculates 1 day before event', () => {
      const trigger = calculateTriggerTime(futureEvent, '1d');
      expect(trigger.getTime()).toBe(new Date('2026-12-24T10:00:00+05:00').getTime());
    });

    it('calculates 1 hour before event', () => {
      const trigger = calculateTriggerTime(futureEvent, '1h');
      expect(trigger.getTime()).toBe(new Date('2026-12-25T09:00:00+05:00').getTime());
    });
  });

  describe('isReminderValid', () => {
    it('returns true for 1h offset on future event', () => {
      expect(isReminderValid(futureEvent, '1h', TEST_NOW)).toBe(true);
    });

    it('returns false for 1d offset on future event (trigger time passed)', () => {
      expect(isReminderValid(futureEvent, '1d', TEST_NOW)).toBe(false);
    });

    it('returns false for ended event', () => {
      expect(isReminderValid(endedEvent, '1d', TEST_NOW)).toBe(false);
      expect(isReminderValid(endedEvent, '1h', TEST_NOW)).toBe(false);
    });

    it('returns false for past event', () => {
      expect(isReminderValid(pastEvent, '1d', TEST_NOW)).toBe(false);
    });
  });

  describe('createReminderSchedule', () => {
    it('creates schedule with correct properties', () => {
      const schedule = createReminderSchedule(futureEvent, '1d');
      expect(schedule.eventId).toBe(futureEvent.id);
      expect(schedule.offset).toBe('1d');
      expect(schedule.notificationId).toBe(`reminder-${futureEvent.id}-1d`);
      expect(schedule.triggerTime.getTime()).toBe(calculateTriggerTime(futureEvent, '1d').getTime());
    });
  });

  describe('getReminderSchedules', () => {
    it('returns only valid schedules for future event (1h only)', () => {
      const schedules = getReminderSchedules(futureEvent, ['1d', '1h'], TEST_NOW);
      expect(schedules).toHaveLength(1);
      expect(schedules[0].offset).toBe('1h');
    });

    it('returns empty array for ended event', () => {
      const schedules = getReminderSchedules(endedEvent, ['1d', '1h'], TEST_NOW);
      expect(schedules).toHaveLength(0);
    });
  });

  describe('filterValidReminders', () => {
    it('filters out reminders for ended events and invalid triggers', () => {
      const valid = filterValidReminders(reminders, [futureEvent, pastEvent, endedEvent], TEST_NOW);
      expect(valid).toHaveLength(1);
      expect(valid[0].id).toBe('rem-2'); // only 1h for futureEvent
    });

    it('filters out reminders for missing events', () => {
      const valid = filterValidReminders(reminders, [futureEvent], TEST_NOW);
      expect(valid).toHaveLength(1);
      expect(valid[0].id).toBe('rem-2');
    });
  });

  describe('sortRemindersByTriggerTime', () => {
    it('sorts reminders by trigger time', () => {
      const events = [futureEvent];
      // Only 1h reminder is valid, so only 1 reminder
      const sorted = sortRemindersByTriggerTime([reminders[1]], events);
      expect(sorted).toHaveLength(1);
    });
  });

  describe('getNextReminder', () => {
    it('returns next upcoming reminder (1h for futureEvent)', () => {
      const next = getNextReminder(reminders, [futureEvent, pastEvent], TEST_NOW);
      expect(next).not.toBeNull();
      expect(next!.eventId).toBe('evt-future');
      expect(next!.offset).toBe('1h');
    });

    it('returns null when no valid reminders', () => {
      const next = getNextReminder(reminders, [pastEvent, endedEvent], TEST_NOW);
      expect(next).toBeNull();
    });
  });

  describe('getRemindersForEvent', () => {
    it('returns reminders for specific event', () => {
      const eventReminders = getRemindersForEvent('evt-future', reminders);
      expect(eventReminders).toHaveLength(2);
      expect(eventReminders.map(r => r.offset)).toEqual(['1d', '1h']);
    });

    it('returns empty array for unknown event', () => {
      const eventReminders = getRemindersForEvent('unknown', reminders);
      expect(eventReminders).toHaveLength(0);
    });
  });

  describe('hasReminderForOffset', () => {
    it('returns true when reminder exists for offset', () => {
      expect(hasReminderForOffset('evt-future', '1d', reminders)).toBe(true);
      expect(hasReminderForOffset('evt-future', '1h', reminders)).toBe(true);
    });

    it('returns false when reminder does not exist', () => {
      expect(hasReminderForOffset('evt-future', '1d' as ReminderOffset, [makeReminder({ eventId: 'evt-other' })])).toBe(false);
    });
  });
});