import { describe, it, expect } from 'vitest';
import type { Event } from '../../src/types/index';
import {
  filterEvents,
  sortByStartAsc,
  searchEvents,
  getEventById,
  getApprovedEvents,
  getPendingEvents,
  getRejectedEvents,
  getSavedEvents,
  isEventPast,
  countResults,
} from '../../src/data/selectors';

const base = new Date('2026-12-18T09:00:00+05:00');
const iso = (d: Date) => d.toISOString();

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'evt-1',
    title: 'Test Event',
    category: 'tech_talk',
    format: 'online',
    city: null,
    venueOrUrl: 'https://example.com',
    startsAt: iso(base),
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
    createdAt: iso(base),
    updatedAt: iso(base),
    ...overrides,
  };
}

describe('selectors', () => {
  it('sortByStartAsc orders events by start date', () => {
    const events = [
      makeEvent({ id: 'a', title: 'B', startsAt: iso(new Date('2026-12-25T00:00:00+05:00')) }),
      makeEvent({ id: 'b', title: 'A', startsAt: iso(new Date('2026-12-20T00:00:00+05:00')) }),
      makeEvent({ id: 'c', title: 'C', startsAt: iso(new Date('2026-12-22T00:00:00+05:00')) }),
    ];
    const sorted = sortByStartAsc(events);
    expect(sorted.map((e) => e.id)).toEqual(['b', 'c', 'a']);
  });

  it('filterEvents by category', () => {
    const events = [
      makeEvent({ id: 'a', category: 'hackathon' }),
      makeEvent({ id: 'b', category: 'design' }),
    ];
    expect(filterEvents(events, { category: 'design' }).map((e) => e.id)).toEqual(['b']);
  });

  it('filterEvents by city Online excludes in-person and city-null mismatches', () => {
    const events = [
      makeEvent({ id: 'a', format: 'online', city: null }),
      makeEvent({ id: 'b', format: 'in_person', city: 'Lahore' }),
      makeEvent({ id: 'c', format: 'online', city: null }),
    ];
    expect(filterEvents(events, { city: 'Online' }).map((e) => e.id)).toEqual(['a', 'c']);
  });

  it('filterEvents hides past events by default', () => {
    const events = [
      makeEvent({ id: 'past', startsAt: iso(new Date('2026-12-01T00:00:00+05:00')) }),
      makeEvent({ id: 'future', startsAt: iso(new Date('2026-12-25T00:00:00+05:00')) }),
    ];
    expect(filterEvents(events, {}).map((e) => e.id)).toEqual(['future']);
  });

  it('filterEvents includes past events when includePast is true', () => {
    const events = [
      makeEvent({ id: 'past', startsAt: iso(new Date('2026-12-01T00:00:00+05:00')) }),
    ];
    expect(filterEvents(events, { includePast: true }).map((e) => e.id)).toEqual(['past']);
  });

  it('searchEvents matches title case-insensitive', () => {
    const events = [
      makeEvent({ id: 'a', title: 'React Meetup' }),
      makeEvent({ id: 'b', title: 'Design Talk' }),
    ];
    expect(searchEvents(events, 'react').map((e) => e.id)).toEqual(['a']);
  });

  it('search returns empty when no match', () => {
    const events = [makeEvent({ id: 'a', title: 'React Meetup' })];
    expect(searchEvents(events, 'nothing').length).toBe(0);
  });

  it('getEventById returns the matching event', () => {
    const events = [makeEvent({ id: 'a' }), makeEvent({ id: 'b' })];
    expect(getEventById(events, 'b')?.id).toBe('b');
    expect(getEventById(events, 'zzz')).toBeUndefined();
  });

  it('getApprovedEvents / getPendingEvents / getRejectedEvents split by status', () => {
    const events = [
      makeEvent({ id: 'a', status: 'approved' }),
      makeEvent({ id: 'b', status: 'pending' }),
      makeEvent({ id: 'c', status: 'rejected' }),
    ];
    expect(getApprovedEvents(events).map((e) => e.id)).toEqual(['a']);
    expect(getPendingEvents(events).map((e) => e.id)).toEqual(['b']);
    expect(getRejectedEvents(events).map((e) => e.id)).toEqual(['c']);
  });

  it('getSavedEvents returns only saved ids sorted by start', () => {
    const events = [
      makeEvent({ id: 'b', startsAt: iso(new Date('2026-12-25T00:00:00+05:00')) }),
      makeEvent({ id: 'a', startsAt: iso(new Date('2026-12-20T00:00:00+05:00')) }),
    ];
    expect(getSavedEvents(events, ['b', 'a']).map((e) => e.id)).toEqual(['a', 'b']);
  });

  it('countResults returns the length', () => {
    expect(countResults([makeEvent(), makeEvent()])).toBe(2);
  });

  it('isEventPast detects past events', () => {
    expect(isEventPast(makeEvent({ startsAt: iso(new Date('2026-12-01T00:00:00+05:00')) }))).toBe(
      true
    );
    expect(isEventPast(makeEvent({ startsAt: iso(new Date('2026-12-25T00:00:00+05:00')) }))).toBe(
      false
    );
  });
});
