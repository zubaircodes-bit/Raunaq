import { describe, it, expect } from 'vitest';
import {
  getSavedEventIds,
  enrichSavedEvents,
  splitSavedEvents,
  mergeSavedEvents,
  createOptimisticSaved,
  isEventSaved,
} from '../../src/features/saved/logic';
import type { Event, SavedEvent } from '../../src/types';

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

const makeSavedEvent = (partial: Partial<SavedEvent>): SavedEvent => ({
  userId: 'user-1',
  eventId: 'evt-1',
  createdAt: '2026-12-01T00:00:00Z',
  ...partial,
});

const TEST_NOW = new Date('2026-12-24T12:00:00Z');

describe('saved logic', () => {
  const events = [
    makeEvent({ id: 'evt-1', startsAt: '2026-12-25T10:00:00+05:00', endsAt: '2026-12-25T13:00:00+05:00' }),
    makeEvent({ id: 'evt-2', startsAt: '2026-12-01T10:00:00+05:00', endsAt: '2026-12-01T13:00:00+05:00' }),
    makeEvent({ id: 'evt-3', startsAt: '2026-12-30T10:00:00+05:00', endsAt: '2026-12-30T13:00:00+05:00' }),
  ];

  const savedEvents: SavedEvent[] = [
    makeSavedEvent({ eventId: 'evt-1' }),
    makeSavedEvent({ eventId: 'evt-2' }),
    makeSavedEvent({ eventId: 'evt-3' }),
  ];

  const reminders = [
    { eventId: 'evt-1', offset: '1d' as const },
    { eventId: 'evt-3', offset: '1h' as const },
  ];

  describe('getSavedEventIds', () => {
    it('extracts event IDs from saved events', () => {
      expect(getSavedEventIds(savedEvents)).toEqual(['evt-1', 'evt-2', 'evt-3']);
    });

    it('returns empty array for empty input', () => {
      expect(getSavedEventIds([])).toEqual([]);
    });
  });

  describe('enrichSavedEvents', () => {
    it('adds event details and reminder info', () => {
      const enriched = enrichSavedEvents(savedEvents, events, reminders);
      expect(enriched).toHaveLength(3);
      
      const evt1 = enriched.find(e => e.eventId === 'evt-1')!;
      expect(evt1.event.title).toBe('Test Event');
      expect(evt1.hasReminder).toBe(true);

      const evt2 = enriched.find(e => e.eventId === 'evt-2')!;
      expect(evt2.hasReminder).toBe(false);
    });

    it('filters out saved events with missing events', () => {
      const enriched = enrichSavedEvents(
        [...savedEvents, makeSavedEvent({ eventId: 'missing' })],
        events,
        reminders
      );
      expect(enriched).toHaveLength(3);
    });
  });

  describe('splitSavedEvents', () => {
    it('splits into upcoming and ended based on event date', () => {
      const enriched = enrichSavedEvents(savedEvents, events, reminders);
      const { upcoming, ended } = splitSavedEvents(enriched, TEST_NOW);
      
      expect(upcoming).toHaveLength(2);
      expect(upcoming.map(e => e.eventId)).toEqual(['evt-1', 'evt-3']);
      
      expect(ended).toHaveLength(1);
      expect(ended[0].eventId).toBe('evt-2');
    });

    it('sorts upcoming events by start date', () => {
      const enriched = enrichSavedEvents(savedEvents, events, reminders);
      const { upcoming } = splitSavedEvents(enriched, TEST_NOW);
      expect(upcoming.map(e => e.eventId)).toEqual(['evt-1', 'evt-3']);
    });
  });

  describe('mergeSavedEvents', () => {
    it('merges local and remote saved events', () => {
      const local = ['evt-4'];
      const remote = [makeSavedEvent({ eventId: 'evt-1' })];
      
      const merged = mergeSavedEvents(local, remote);
      expect(merged).toHaveLength(2);
      expect(merged.map(e => e.eventId)).toEqual(['evt-1', 'evt-4']);
    });

    it('does not duplicate event IDs', () => {
      const local = ['evt-1'];
      const remote = [makeSavedEvent({ eventId: 'evt-1' })];
      
      const merged = mergeSavedEvents(local, remote);
      expect(merged).toHaveLength(1);
    });

    it('handles empty local array', () => {
      const merged = mergeSavedEvents([], [makeSavedEvent({ eventId: 'evt-1' })]);
      expect(merged).toHaveLength(1);
    });

    it('handles empty remote array', () => {
      const merged = mergeSavedEvents(['evt-1'], []);
      expect(merged).toHaveLength(1);
    });
  });

  describe('createOptimisticSaved', () => {
    it('creates saved event with current timestamp', () => {
      const saved = createOptimisticSaved('evt-1', 'user-1');
      expect(saved.userId).toBe('user-1');
      expect(saved.eventId).toBe('evt-1');
      expect(saved.createdAt).toBeDefined();
    });
  });

  describe('isEventSaved', () => {
    it('returns true when event is in saved list', () => {
      expect(isEventSaved('evt-1', ['evt-1', 'evt-2'])).toBe(true);
    });

    it('returns false when event is not in saved list', () => {
      expect(isEventSaved('evt-3', ['evt-1', 'evt-2'])).toBe(false);
    });
  });
});