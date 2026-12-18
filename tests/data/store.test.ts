import { describe, it, expect, beforeEach } from 'vitest';
import type { Event } from '../../src/types/index';
import { createStore } from '../../src/data/store';

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'evt-1',
    title: 'Test Event',
    category: 'tech_talk',
    format: 'online',
    city: null,
    venueOrUrl: 'https://example.com',
    startsAt: new Date('2026-12-20T09:00:00+05:00').toISOString(),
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
    createdAt: new Date('2026-12-01T00:00:00+05:00').toISOString(),
    updatedAt: new Date('2026-12-01T00:00:00+05:00').toISOString(),
    ...overrides,
  };
}

function freshStore(events: Event[] = [makeEvent()]) {
  localStorage.clear();
  return createStore(events);
}

describe('store reducer actions', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with seed events', () => {
    const events = [makeEvent({ id: 'a' }), makeEvent({ id: 'b' })];
    const store = freshStore(events);
    expect(store.state.events.length).toBe(2);
  });

  it('SAVE_EVENT adds to savedEventIds', () => {
    const store = freshStore();
    store.dispatch({ type: 'SAVE_EVENT', payload: 'evt-1' });
    expect(store.state.user.savedEventIds).toContain('evt-1');
  });

  it('SAVE_EVENT does not duplicate', () => {
    const store = freshStore();
    store.dispatch({ type: 'SAVE_EVENT', payload: 'evt-1' });
    store.dispatch({ type: 'SAVE_EVENT', payload: 'evt-1' });
    expect(store.state.user.savedEventIds.filter((id) => id === 'evt-1').length).toBe(1);
  });

  it('UNSAVE_EVENT removes from savedEventIds', () => {
    const store = freshStore();
    store.dispatch({ type: 'SAVE_EVENT', payload: 'evt-1' });
    store.dispatch({ type: 'UNSAVE_EVENT', payload: 'evt-1' });
    expect(store.state.user.savedEventIds).not.toContain('evt-1');
  });

  it('ADD_REMINDER adds an offset', () => {
    const store = freshStore();
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-1', offset: '1d' } });
    const r = store.state.user.reminders.find((rem) => rem.eventId === 'evt-1');
    expect(r?.offsets).toContain('1d');
  });

  it('ADD_REMINDER stacks offsets without duplicating', () => {
    const store = freshStore();
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-1', offset: '1d' } });
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-1', offset: '1h' } });
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-1', offset: '1d' } });
    const r = store.state.user.reminders.find((rem) => rem.eventId === 'evt-1');
    expect(r?.offsets.sort()).toEqual(['1d', '1h']);
  });

  it('REMOVE_REMINDER removes a single offset', () => {
    const store = freshStore();
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-1', offset: '1d' } });
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-1', offset: '1h' } });
    store.dispatch({ type: 'REMOVE_REMINDER', payload: { eventId: 'evt-1', offset: '1d' } });
    const r = store.state.user.reminders.find((rem) => rem.eventId === 'evt-1');
    expect(r?.offsets).toEqual(['1h']);
  });

  it('REMOVE_REMINDER removes entry when no offsets remain', () => {
    localStorage.clear();
    const store = freshStore([makeEvent({ id: 'evt-rem' })]);
    store.dispatch({ type: 'ADD_REMINDER', payload: { eventId: 'evt-rem', offset: '1d' } });
    store.dispatch({ type: 'REMOVE_REMINDER', payload: { eventId: 'evt-rem', offset: '1d' } });
    expect(store.state.user.reminders.find((rem) => rem.eventId === 'evt-rem')).toBeUndefined();
  });

  it('ADD_EVENT (submission) adds a pending event', () => {
    const store = freshStore();
    const newEvent = makeEvent({ id: 'evt-new', status: 'pending' });
    store.dispatch({ type: 'ADD_EVENT', payload: newEvent });
    expect(store.state.events.some((e) => e.id === 'evt-new')).toBe(true);
  });

  it('UPDATE_EVENT approves/rejects/edits an event by id', () => {
    const store = freshStore();
    const updated = makeEvent({ id: 'evt-1', status: 'rejected', rejectionReason: 'spam' });
    store.dispatch({ type: 'UPDATE_EVENT', payload: updated });
    expect(store.state.events.find((e) => e.id === 'evt-1')?.status).toBe('rejected');
    expect(store.state.events.find((e) => e.id === 'evt-1')?.rejectionReason).toBe('spam');
  });

  it('REMOVE_EVENT removes an event', () => {
    const store = freshStore([makeEvent({ id: 'a' }), makeEvent({ id: 'b' })]);
    store.dispatch({ type: 'REMOVE_EVENT', payload: 'a' });
    expect(store.state.events.map((e) => e.id)).toEqual(['b']);
  });

  it('SET_USER_FIELD updates theme and reviewer mode', () => {
    const store = freshStore();
    store.dispatch({
      type: 'SET_USER_FIELD',
      payload: { theme: 'dark', reviewerMode: true, reviewerName: 'Alice' },
    });
    expect(store.state.user.theme).toBe('dark');
    expect(store.state.user.reviewerMode).toBe(true);
    expect(store.state.user.reviewerName).toBe('Alice');
  });

  it('RESET_DATA restores seed events and clears user state', () => {
    const seed = [makeEvent({ id: 'a' })];
    const store = freshStore(seed);
    store.dispatch({ type: 'SAVE_EVENT', payload: 'a' });
    store.dispatch({ type: 'RESET_DATA' });
    expect(store.state.user.savedEventIds).toEqual([]);
    expect(store.state.events.map((e) => e.id)).toEqual(['a']);
  });
});
