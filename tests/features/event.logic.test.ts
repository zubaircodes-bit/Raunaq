import { describe, it, expect } from 'vitest';
import {
  getEventStatus,
  getReminderTimes,
  generateEventICS,
  getShareContent,
  getCalendarShareContent,
  canSaveEvent,
  canSetReminder,
  getEventDateParts,
  formatEventDateTime,
} from '../../src/features/event/logic';
import type { Event } from '../../src/types';

const makeEvent = (partial: Partial<Event>): Event => ({
  id: 'evt-1',
  title: 'Test Event',
  category: 'meetup',
  format: 'in_person',
  city: 'Lahore',
  venueOrUrl: 'Tech Hub Lahore',
  startsAt: '2026-12-25T10:00:00+05:00',
  endsAt: '2026-12-25T13:00:00+05:00',
  timeZone: 'Asia/Karachi',
  description: 'A test event',
  registrationUrl: 'https://example.com/register',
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

// Use a fixed "now" that is after the past event but before the future event
const TEST_NOW = new Date('2026-12-24T12:00:00Z');

describe('event detail logic', () => {
  const futureEvent = makeEvent({ startsAt: '2026-12-25T10:00:00+05:00', endsAt: '2026-12-25T13:00:00+05:00' });
  const pastEvent = makeEvent({ startsAt: '2026-12-01T10:00:00+05:00', endsAt: '2026-12-01T13:00:00+05:00' });
  const pendingEvent = makeEvent({ status: 'pending' });
  const rejectedEvent = makeEvent({ status: 'rejected' });

  describe('getEventStatus', () => {
    it('returns upcoming for future events', () => {
      expect(getEventStatus(futureEvent, TEST_NOW)).toBe('upcoming');
    });

    it('returns ended for past events', () => {
      expect(getEventStatus(pastEvent, TEST_NOW)).toBe('ended');
    });
  });

  describe('getReminderTimes', () => {
    it('returns correct reminder times for 1d and 1h offsets', () => {
      const reminders = getReminderTimes(futureEvent, ['1d', '1h']);
      expect(reminders).toHaveLength(2);
      expect(reminders[0].offset).toBe('1d');
      expect(reminders[0].label).toBe('1 day before');
      expect(reminders[1].offset).toBe('1h');
      expect(reminders[1].label).toBe('1 hour before');
    });
  });

  describe('generateEventICS', () => {
    it('generates valid ICS content', () => {
      const ics = generateEventICS(futureEvent);
      expect(ics).toContain('BEGIN:VCALENDAR');
      expect(ics).toContain('END:VCALENDAR');
      expect(ics).toContain('BEGIN:VEVENT');
      expect(ics).toContain('END:VEVENT');
      expect(ics).toContain(futureEvent.title);
      expect(ics).toContain('DTSTART:');
      expect(ics).toContain('DTEND:');
    });
  });

  describe('getShareContent', () => {
    it('returns shareable content with title, message, and url', () => {
      const content = getShareContent(futureEvent);
      expect(content.title).toBe(futureEvent.title);
      expect(content.message).toContain(futureEvent.title);
      expect(content.url).toBe(`https://raunaq.app/events/${futureEvent.id}`);
    });
  });

  describe('getCalendarShareContent', () => {
    it('returns calendar share content with ICS data URL', () => {
      const content = getCalendarShareContent(futureEvent);
      expect(content.title).toBe(futureEvent.title);
      expect(content.url).toContain('data:text/calendar;charset=utf-8,');
    });
  });

  describe('canSaveEvent', () => {
    it('returns true for approved upcoming events', () => {
      expect(canSaveEvent(futureEvent, TEST_NOW)).toBe(true);
    });

    it('returns false for ended events', () => {
      expect(canSaveEvent(pastEvent, TEST_NOW)).toBe(false);
    });

    it('returns false for pending events', () => {
      expect(canSaveEvent(pendingEvent, TEST_NOW)).toBe(false);
    });

    it('returns false for rejected events', () => {
      expect(canSaveEvent(rejectedEvent, TEST_NOW)).toBe(false);
    });
  });

  describe('canSetReminder', () => {
    it('returns true for approved upcoming events', () => {
      expect(canSetReminder(futureEvent, TEST_NOW)).toBe(true);
    });

    it('returns false for ended events', () => {
      expect(canSetReminder(pastEvent, TEST_NOW)).toBe(false);
    });

    it('returns false for pending events', () => {
      expect(canSetReminder(pendingEvent, TEST_NOW)).toBe(false);
    });
  });

  describe('getEventDateParts', () => {
    it('returns day and month for event', () => {
      const parts = getEventDateParts(futureEvent);
      expect(parts.day).toBe('25');
      expect(parts.month).toBe('DEC');
    });
  });

  describe('formatEventDateTime', () => {
    it('formats date and time with timezone', () => {
      const formatted = formatEventDateTime(futureEvent);
      expect(formatted).toContain('December');
      expect(formatted).toContain('25');
      expect(formatted).toContain('2026');
      expect(formatted).toContain('10:00');
    });
  });
});