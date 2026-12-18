import { describe, it, expect } from 'vitest';
import { getDueReminders, removeExpiredReminders } from '../../src/lib/notifications';
import type { Event } from '../../src/types/index';

const now = new Date('2026-12-20T10:00:00+05:00').getTime();

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'evt-1',
    title: 'Test Event',
    category: 'tech_talk',
    format: 'online',
    city: null,
    venueOrUrl: 'https://example.com',
    startsAt: new Date(now + 30 * 60 * 1000).toISOString(),
    endsAt: null,
    timeZone: 'Asia/Karachi',
    description: 'A test event',
    registrationUrl: null,
    isPaid: false,
    organizerId: 'org-1',
    status: 'approved',
    source: 'seed',
    featured: false,
    rejectionReason: null,
    createdAt: new Date(now).toISOString(),
    updatedAt: new Date(now).toISOString(),
    ...overrides,
  };
}

describe('notifications', () => {
  it('getDueReminders returns reminders whose time has arrived', () => {
    const event = makeEvent();
    const reminders = [{ eventId: 'evt-1', offsets: ['1h', '1d'] }];
    const due = getDueReminders(reminders, [event], now);
    expect(due.length).toBe(2);
    expect(due.every((d) => d.eventId === 'evt-1')).toBe(true);
  });

  it('getDueReminders excludes reminders not yet due', () => {
    const future = makeEvent({
      startsAt: new Date(now + 3 * 60 * 60 * 1000).toISOString(),
    });
    const reminders = [{ eventId: 'evt-1', offsets: ['1h'] }];
    const due = getDueReminders(reminders, [future], now);
    expect(due.length).toBe(0);
  });

  it('getDueReminders ignores unknown event ids', () => {
    const reminders = [{ eventId: 'missing', offsets: ['1h'] }];
    expect(getDueReminders(reminders, [], now).length).toBe(0);
  });

  it('removeExpiredReminders drops reminders for past events', () => {
    const past = makeEvent({
      startsAt: new Date(now - 60 * 60 * 1000).toISOString(),
    });
    const reminders = [{ eventId: 'evt-1', offsets: ['1h'] }];
    const result = removeExpiredReminders(reminders, [past], now);
    expect(result.length).toBe(0);
  });

  it('removeExpiredReminders keeps future reminders not yet fired', () => {
    const future = makeEvent({
      startsAt: new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString(),
    });
    const reminders = [{ eventId: 'evt-1', offsets: ['1d'] }];
    const result = removeExpiredReminders(reminders, [future], now);
    expect(result.length).toBe(1);
  });

  it('removeExpiredReminders drops fired offsets when none remain', () => {
    const event = makeEvent();
    const reminders = [{ eventId: 'evt-1', offsets: ['1h', '1d'] }];
    const result = removeExpiredReminders(reminders, [event], now);
    expect(result.length).toBe(0);
  });
});
