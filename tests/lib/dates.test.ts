import { describe, it, expect } from 'vitest';
import { formatIcs, generateIcs, formatZoned, isEventPast } from '../../src/lib/dates';
import type { Event } from '../../src/types/index';

const base = '2026-12-20T09:00:00+05:00';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'evt-1',
    title: 'Test Event',
    category: 'tech_talk',
    format: 'online',
    city: null,
    venueOrUrl: 'https://example.com',
    startsAt: base,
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
    createdAt: base,
    updatedAt: base,
    ...overrides,
  };
}

describe('dates', () => {
  it('formatIcs produces a compact UTC timestamp', () => {
    expect(formatIcs('2026-12-20T09:00:00+05:00')).toBe('20261220T040000Z');
  });

  it('generateIcs is a valid iCalendar', () => {
    const ics = generateIcs(makeEvent());
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('END:VEVENT');
    expect(ics).toContain(`DTSTART:${formatIcs(base)}`);
    expect(ics).toContain(`SUMMARY:${makeEvent().title}`);
    expect(ics).toContain('DESCRIPTION:');
    expect(ics).toContain(`URL:${window.location.origin}/events/evt-1`);
  });

  it('generateIcs includes the end date when provided', () => {
    const ics = generateIcs(makeEvent({ endsAt: '2026-12-20T11:00:00+05:00' }));
    expect(ics).toContain(`DTEND:${formatIcs('2026-12-20T11:00:00+05:00')}`);
  });

  it('formatZoned renders in the event time zone', () => {
    const out = formatZoned(base, 'Asia/Karachi');
    expect(out).toContain('2026');
    expect(out).toContain('Dec');
  });

  it('isEventPast detects past events', () => {
    expect(isEventPast(makeEvent({ startsAt: '2026-01-01T00:00:00+05:00' }))).toBe(true);
    expect(isEventPast(makeEvent({ startsAt: '2099-01-01T00:00:00+05:00' }))).toBe(false);
  });
});
