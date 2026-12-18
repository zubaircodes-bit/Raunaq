import { describe, it, expect } from 'vitest';
import {
  getOrganizerProfile,
  getOrganizerUpcomingEvents,
  getOrganizerEventCounts,
  formatOrganizerDisplayName,
  hasUpcomingEvents,
} from '../../src/features/organizer/logic';
import type { Event, Organizer } from '../../src/types';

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

const makeOrganizer = (partial: Partial<Organizer>): Organizer => ({
  id: 'org-1',
  name: 'Test Organizer',
  bio: 'A test organizer',
  createdAt: '2026-12-01T00:00:00Z',
  ...partial,
});

describe('organizer logic', () => {
  const organizer = makeOrganizer({ id: 'org-1', name: 'GDG Lahore' });
  const events = [
    makeEvent({ id: 'evt-1', organizerId: 'org-1', startsAt: '2026-12-25T10:00:00+05:00', endsAt: '2026-12-25T13:00:00+05:00' }),
    makeEvent({ id: 'evt-2', organizerId: 'org-1', startsAt: '2026-12-30T10:00:00+05:00', endsAt: '2026-12-30T13:00:00+05:00' }),
    makeEvent({ id: 'evt-3', organizerId: 'org-1', startsAt: '2026-12-01T10:00:00+05:00', endsAt: '2026-12-01T13:00:00+05:00' }),
    makeEvent({ id: 'evt-4', organizerId: 'org-2', startsAt: '2026-12-01T10:00:00+05:00', endsAt: '2026-12-01T13:00:00+05:00' }), // different organizer, past event
    makeEvent({ id: 'evt-5', organizerId: 'org-1', status: 'pending' }), // not approved
  ];

  describe('getOrganizerProfile', () => {
    it('returns organizer with upcoming events and past count', () => {
      const profile = getOrganizerProfile(organizer, events);
      expect(profile.id).toBe('org-1');
      expect(profile.name).toBe('GDG Lahore');
      expect(profile.upcomingEvents).toHaveLength(2);
      expect(profile.upcomingEvents.map(e => e.id)).toEqual(['evt-1', 'evt-2']);
      expect(profile.pastEventsCount).toBe(1);
    });

    it('filters out non-approved events', () => {
      const profile = getOrganizerProfile(organizer, events);
      expect(profile.upcomingEvents.every(e => e.status === 'approved')).toBe(true);
    });
  });

  describe('getOrganizerUpcomingEvents', () => {
    it('returns only upcoming approved events for organizer', () => {
      const upcoming = getOrganizerUpcomingEvents('org-1', events);
      expect(upcoming).toHaveLength(2);
      expect(upcoming.map(e => e.id)).toEqual(['evt-1', 'evt-2']);
    });

    it('returns empty array for organizer with no events', () => {
      const upcoming = getOrganizerUpcomingEvents('org-3', events);
      expect(upcoming).toHaveLength(0);
    });
  });

  describe('getOrganizerEventCounts', () => {
    it('returns correct counts', () => {
      const counts = getOrganizerEventCounts(events, 'org-1');
      expect(counts.total).toBe(3); // evt-1, evt-2, evt-3 (approved)
      expect(counts.upcoming).toBe(2); // evt-1, evt-2
      expect(counts.past).toBe(1); // evt-3
    });

    it('returns zeros for unknown organizer', () => {
      const counts = getOrganizerEventCounts(events, 'org-999');
      expect(counts.total).toBe(0);
      expect(counts.upcoming).toBe(0);
      expect(counts.past).toBe(0);
    });
  });

  describe('formatOrganizerDisplayName', () => {
    it('returns organizer name', () => {
      expect(formatOrganizerDisplayName(organizer)).toBe('GDG Lahore');
    });
  });

  describe('hasUpcomingEvents', () => {
    it('returns true when organizer has upcoming events', () => {
      expect(hasUpcomingEvents('org-1', events)).toBe(true);
    });

    it('returns false when organizer has no upcoming events', () => {
      expect(hasUpcomingEvents('org-2', events)).toBe(false);
    });
  });
});