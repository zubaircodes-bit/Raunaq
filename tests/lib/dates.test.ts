import { describe, it, expect } from 'vitest';
import { formatZoned, generateIcs, isEventPast } from '../../src/lib/dates';
import type { Event } from '../../src/types/index';

const event: Event = {
  id: 'evt-test',
  title: 'Test Meetup',
  category: 'meetup',
  format: 'in_person',
  city: 'Lahore',
  venueOrUrl: 'Tech Hub',
  startsAt: '2026-12-20T10:00:00+05:00',
  endsAt: '2026-12-20T12:00:00+05:00',
  timeZone: 'Asia/Karachi',
  description: 'Line one\nLine two',
  registrationUrl: null,
  isPaid: false,
  organizerId: 'org-1',
  status: 'approved',
  source: 'seed',
  featured: false,
  rejectionReason: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

describe('dates', () => {
  it('formats a date in an explicit time zone', () => {
    const text = formatZoned(event.startsAt, 'Asia/Karachi');
    expect(text).toContain('Dec 20, 2026');
    expect(text).toContain('GMT+5');
  });

  it('generates valid ICS output', () => {
    const ics = generateIcs(event, 'https://raunaq.example.com');
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).toContain('DTSTART:20261220T050000Z');
    expect(ics).toContain('DTEND:20261220T070000Z');
    expect(ics).toContain('SUMMARY:Test Meetup');
    expect(ics).toContain('LOCATION:Lahore');
    expect(ics).toContain('DESCRIPTION:Line one\\nLine two');
    expect(ics).toContain('URL:https://raunaq.example.com/events/evt-test');
  });

  it('detects past and future events', () => {
    expect(isEventPast({ startsAt: '2020-01-01T00:00:00Z' })).toBe(true);
    expect(isEventPast({ startsAt: '2099-01-01T00:00:00Z' })).toBe(false);
  });
});
