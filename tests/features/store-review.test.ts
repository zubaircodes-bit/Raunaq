import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createStore } from '../../src/data/store';
import { SEED_EVENTS } from '../../src/data/seed';
import type { Event } from '../../src/types';

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

describe('store review flow', () => {
  it('adds a submitted event with pending status', () => {
    const store = createStore(SEED_EVENTS);
    const initialCount = store.state.events.length;

    const newEvent: Event = {
      id: 'evt-new-1',
      title: 'Test Meetup',
      category: 'meetup',
      format: 'in_person',
      city: 'Lahore',
      venueOrUrl: 'Tech Hub',
      startsAt: '2026-12-25T10:00:00+05:00',
      endsAt: '2026-12-25T13:00:00+05:00',
      timeZone: 'Asia/Karachi',
      description: 'A test meetup for the community.',
      registrationUrl: null,
      isPaid: false,
      organizerId: 'user-1',
      organizerName: 'Test Organizer',
      status: 'pending',
      source: 'submission',
      featured: false,
      rejectionReason: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'user-1',
    };

    store.dispatch({ type: 'ADD_EVENT', payload: newEvent });

    expect(store.state.events).toHaveLength(initialCount + 1);
    const added = store.state.events.find((e) => e.id === 'evt-new-1');
    expect(added).toBeDefined();
    expect(added?.status).toBe('pending');
  });

  it('updates event status from pending to approved', () => {
    const store = createStore(SEED_EVENTS);
    const pending = store.state.events.find((e) => e.status === 'pending');
    expect(pending).toBeDefined();

    const updated: Event = { ...pending!, status: 'approved', rejectionReason: null, updatedAt: new Date().toISOString() };
    store.dispatch({ type: 'UPDATE_EVENT', payload: updated });

    const event = store.state.events.find((e) => e.id === pending!.id);
    expect(event?.status).toBe('approved');
    expect(event?.rejectionReason).toBeNull();
  });

  it('updates event status from pending to rejected with reason', () => {
    const store = createStore(SEED_EVENTS);
    const pending = store.state.events.find((e) => e.status === 'pending');
    expect(pending).toBeDefined();

    const updated: Event = {
      ...pending!,
      status: 'rejected',
      rejectionReason: 'Not a real event',
      updatedAt: new Date().toISOString(),
    };
    store.dispatch({ type: 'UPDATE_EVENT', payload: updated });

    const event = store.state.events.find((e) => e.id === pending!.id);
    expect(event?.status).toBe('rejected');
    expect(event?.rejectionReason).toBe('Not a real event');
  });

  it('restores a rejected event back to pending', () => {
    const store = createStore(SEED_EVENTS);
    const pending = store.state.events.find((e) => e.status === 'pending');
    expect(pending).toBeDefined();

    const rejected: Event = {
      ...pending!,
      status: 'rejected',
      rejectionReason: 'Spam',
      updatedAt: new Date().toISOString(),
    };
    store.dispatch({ type: 'UPDATE_EVENT', payload: rejected });

    const restored: Event = {
      ...rejected,
      status: 'pending',
      rejectionReason: null,
      updatedAt: new Date().toISOString(),
    };
    store.dispatch({ type: 'UPDATE_EVENT', payload: restored });

    const event = store.state.events.find((e) => e.id === pending!.id);
    expect(event?.status).toBe('pending');
    expect(event?.rejectionReason).toBeNull();
  });

  it('stores and retrieves private contact', () => {
    const store = createStore(SEED_EVENTS);
    const event = store.state.events[0];

    store.dispatch({ type: 'SET_PRIVATE_CONTACT', payload: { eventId: event.id, contact: 'test@example.com' } });

    expect(store.getPrivateContact(event.id)).toBe('test@example.com');
  });

  it('set user field enables reviewer mode', () => {
    const store = createStore(SEED_EVENTS);
    expect(store.state.user.reviewerMode).toBe(false);

    store.dispatch({
      type: 'SET_USER_FIELD',
      payload: { reviewerMode: true, reviewerName: 'Aisha' },
    });

    expect(store.state.user.reviewerMode).toBe(true);
    expect(store.state.user.reviewerName).toBe('Aisha');
  });
});
