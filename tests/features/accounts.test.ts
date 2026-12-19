import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createStore } from '../../src/data/store';
import { SEED_EVENTS } from '../../src/data/seed';
import type { Event, ReviewLogEntry } from '../../src/types';
import { validateTitle, validateDescription, validateConsent, validateCity, validateEndsAt } from '../../src/lib/validation';

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe('accounts - review log', () => {
  it('stores review log entries with reviewer ID, action, time, and note', () => {
    const store = createStore(SEED_EVENTS);
    const eventId = store.state.events[0].id;

    const entry: ReviewLogEntry = {
      id: 'log-1',
      eventId,
      action: 'approved',
      reviewer: 'user-admin-1',
      at: new Date().toISOString(),
      note: null,
    };

    store.dispatch({ type: 'ADD_REVIEW_LOG', payload: entry });

    expect(store.state.reviewLog).toHaveLength(1);
    expect(store.state.reviewLog[0]).toMatchObject({
      eventId,
      action: 'approved',
      reviewer: 'user-admin-1',
      note: null,
    });
  });

  it('stores multiple review log entries', () => {
    const store = createStore(SEED_EVENTS);
    const eventId = store.state.events[0].id;

    store.dispatch({ type: 'ADD_REVIEW_LOG', payload: { id: 'log-1', eventId, action: 'approved', reviewer: 'rev-1', at: new Date().toISOString(), note: null } });
    store.dispatch({ type: 'ADD_REVIEW_LOG', payload: { id: 'log-2', eventId, action: 'rejected', reviewer: 'rev-2', at: new Date().toISOString(), note: 'Spam' } });

    expect(store.state.reviewLog).toHaveLength(2);
    expect(store.state.reviewLog[1].action).toBe('rejected');
    expect(store.state.reviewLog[1].note).toBe('Spam');
  });

  it('resets review log on RESET_DATA', () => {
    const store = createStore(SEED_EVENTS);
    store.dispatch({ type: 'ADD_REVIEW_LOG', payload: { id: 'log-1', eventId: 'evt-1', action: 'approved', reviewer: 'rev-1', at: new Date().toISOString(), note: null } });
    expect(store.state.reviewLog).toHaveLength(1);

    store.dispatch({ type: 'RESET_DATA' });
    expect(store.state.reviewLog).toHaveLength(0);
  });
});

describe('accounts - submission account linking', () => {
  it('stores account ID as createdBy and organizerId', () => {
    const store = createStore(SEED_EVENTS);
    const newEvent: Event = {
      id: 'evt-sub-1',
      title: 'Community Meetup',
      category: 'meetup',
      format: 'in_person',
      city: 'Lahore',
      venueOrUrl: 'Tech Hub',
      startsAt: '2026-12-25T10:00:00+05:00',
      endsAt: null,
      timeZone: 'Asia/Karachi',
      description: 'A community meetup.',
      registrationUrl: null,
      isPaid: false,
      organizerId: 'user-account-42',
      organizerName: 'Jane Doe',
      status: 'pending',
      source: 'submission',
      featured: false,
      rejectionReason: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'user-account-42',
    };

    store.dispatch({ type: 'ADD_EVENT', payload: newEvent });

    const added = store.state.events.find((e) => e.id === 'evt-sub-1');
    expect(added?.createdBy).toBe('user-account-42');
    expect(added?.organizerId).toBe('user-account-42');
    expect(added?.organizerName).toBe('Jane Doe');
    expect(added?.status).toBe('pending');
  });
});

describe('accounts - validation rules', () => {
  it('enforces title length 5-120 characters', () => {
    expect(validateTitle('Hi')).toBe('Title must be at least 5 characters.');
    expect(validateTitle('Valid Title')).toBeNull();
    expect(validateTitle('x'.repeat(121))).toBe('Title must be at most 120 characters.');
  });

  it('enforces description length 40-2000 characters', () => {
    expect(validateDescription('Short')).toBe('Description must be at least 40 characters.');
    expect(validateDescription('x'.repeat(40))).toBeNull();
    expect(validateDescription('x'.repeat(2001))).toBe('Description must be at most 2000 characters.');
  });

  it('enforces consent checkbox', () => {
    expect(validateConsent(false)).toBe('You must confirm this event is real and you are allowed to share it.');
    expect(validateConsent(true)).toBeNull();
  });

  it('enforces city required for in-person events', () => {
    expect(validateCity(null, 'in_person')).toBe('City is required for in-person events.');
    expect(validateCity('', 'in_person')).toBe('City is required for in-person events.');
    expect(validateCity('Lahore', 'in_person')).toBeNull();
    expect(validateCity(null, 'online')).toBeNull();
  });

  it('enforces end time after start time', () => {
    expect(validateEndsAt('2026-01-01T10:00:00+05:00', '2026-01-01T11:00:00+05:00')).toBe('End date must be after the start date.');
    expect(validateEndsAt('2026-01-01T12:00:00+05:00', '2026-01-01T10:00:00+05:00')).toBeNull();
    expect(validateEndsAt(null, '2026-01-01T10:00:00+05:00')).toBeNull();
  });
});
