import { describe, it, expect } from 'vitest';
import {
  activeFilterChips,
  filterAndSort,
  filtersToParams,
  parseFilters,
  resultsLabel,
} from '../../src/features/browse/logic';
import type { Event } from '../../src/types/index';

const NOW = new Date('2026-12-18T12:00:00Z');

function makeEvent(partial: Partial<Event>): Event {
  return {
    id: 'e1',
    title: 'Lahore React Meetup',
    category: 'meetup',
    format: 'in_person',
    city: 'Lahore',
    venueOrUrl: 'Tech Hub',
    startsAt: '2026-12-20T10:00:00+05:00',
    endsAt: null,
    timeZone: 'Asia/Karachi',
    description: 'A meetup',
    registrationUrl: null,
    isPaid: false,
    organizerId: 'org-1',
    organizerName: 'Lahore Tech Community',
    status: 'approved',
    source: 'seed',
    featured: false,
    rejectionReason: null,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...partial,
  };
}

const events = [
  makeEvent({ id: 'future-2', startsAt: '2026-12-25T10:00:00+05:00' }),
  makeEvent({
    id: 'past',
    title: 'Old Design Talk',
    category: 'design',
    startsAt: '2026-12-01T10:00:00+05:00',
  }),
  makeEvent({
    id: 'online-paid',
    title: 'Online Hackathon',
    category: 'hackathon',
    format: 'online',
    city: null,
    isPaid: true,
    organizerName: 'National Hackathon Org',
    startsAt: '2026-12-19T10:00:00+05:00',
  }),
  makeEvent({
    id: 'karachi',
    title: 'Karachi Meetup',
    city: 'Karachi',
    organizerName: 'Karachi Design Guild',
    startsAt: '2026-12-30T10:00:00+05:00',
  }),
  makeEvent({ id: 'pending', status: 'pending', title: 'Hidden Pending Event' }),
];

describe('browse logic', () => {
  it('parses and writes URL query filters', () => {
    const params = new URLSearchParams('q=design&city=Lahore&category=meetup&include_past=true');
    const filters = parseFilters(params);
    expect(filters.q).toBe('design');
    expect(filters.city).toBe('Lahore');
    expect(filters.includePast).toBe(true);
    expect(filtersToParams(filters).toString()).toBe(
      'q=design&city=Lahore&category=meetup&include_past=true'
    );
  });

  it('hides past events and pending events by default', () => {
    const result = filterAndSort(events, parseFilters(new URLSearchParams()), NOW);
    expect(result.map((e) => e.id)).toEqual(['online-paid', 'future-2', 'karachi']);
  });

  it('shows ended events when requested, sorted by start date', () => {
    const result = filterAndSort(
      events,
      parseFilters(new URLSearchParams('include_past=true')),
      NOW
    );
    expect(result.map((e) => e.id)).toEqual(['past', 'online-paid', 'future-2', 'karachi']);
  });

  it('searches title, organizer, city and category', () => {
    const byOrganizer = filterAndSort(
      events,
      parseFilters(new URLSearchParams('q=guild')),
      NOW
    );
    expect(byOrganizer.map((e) => e.id)).toEqual(['karachi']);
    const byCategory = filterAndSort(
      events,
      parseFilters(new URLSearchParams('q=tech talk')),
      NOW
    );
    expect(byCategory).toHaveLength(0);
    const byCity = filterAndSort(events, parseFilters(new URLSearchParams('q=karachi')), NOW);
    expect(byCity.map((e) => e.id)).toEqual(['karachi']);
  });

  it('applies city, category, format, price and date range filters', () => {
    const online = filterAndSort(events, parseFilters(new URLSearchParams('city=Online')), NOW);
    expect(online.map((e) => e.id)).toEqual(['online-paid']);

    const free = filterAndSort(events, parseFilters(new URLSearchParams('price=free')), NOW);
    expect(free.map((e) => e.id)).toEqual(['future-2', 'karachi']);

    const paid = filterAndSort(events, parseFilters(new URLSearchParams('price=paid')), NOW);
    expect(paid.map((e) => e.id)).toEqual(['online-paid']);

    const week = filterAndSort(
      events,
      parseFilters(new URLSearchParams('date_range=this_week')),
      NOW
    );
    expect(week.map((e) => e.id)).toEqual(['online-paid', 'future-2']);

    const custom = filterAndSort(
      events,
      parseFilters(new URLSearchParams('date_range=custom&custom_start=2026-12-24&custom_end=2026-12-26')),
      NOW
    );
    expect(custom.map((e) => e.id)).toEqual(['future-2']);
  });

  it('builds removable filter chips and result labels', () => {
    const chips = activeFilterChips(
      parseFilters(new URLSearchParams('q=react&city=Lahore&include_past=true'))
    );
    expect(chips.map((c) => c.key)).toEqual(['q', 'city', 'include_past']);
    expect(resultsLabel(1)).toBe('1 event');
    expect(resultsLabel(3)).toBe('3 events');
  });
});
