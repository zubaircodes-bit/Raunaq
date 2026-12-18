import { describe, it, expect } from 'vitest';
import { events, organizers } from '../src/data/seed';

describe('seed data', () => {
  it('has at least 20 events', () => {
    expect(events.length).toBeGreaterThanOrEqual(20);
  });

  it('has organizers', () => {
    expect(organizers.length).toBeGreaterThan(0);
  });

  it('every event has a valid id, title, and status', () => {
    for (const event of events) {
      expect(typeof event.id).toBe('string');
      expect(event.id.length).toBeGreaterThan(0);
      expect(typeof event.title).toBe('string');
      expect(event.title.length).toBeGreaterThan(0);
      expect(['pending', 'approved', 'rejected']).toContain(event.status);
    }
  });

  it('every event references a known organizer', () => {
    const organizerIds = new Set(organizers.map((o) => o.id));
    for (const event of events) {
      expect(organizerIds.has(event.organizerId)).toBe(true);
    }
  });

  it('at least two events are pending', () => {
    const pending = events.filter((e) => e.status === 'pending');
    expect(pending.length).toBeGreaterThanOrEqual(2);
  });

  it('spans Lahore, Karachi, Islamabad, and online', () => {
    const cities = new Set(events.map((e) => e.city));
    expect(cities.has('Lahore')).toBe(true);
    expect(cities.has('Karachi')).toBe(true);
    expect(cities.has('Islamabad')).toBe(true);
    expect(cities.has(null)).toBe(true);
  });

  it('spans all six categories', () => {
    const categories = new Set(events.map((e) => e.category));
    expect(categories.has('hackathon')).toBe(true);
    expect(categories.has('competition')).toBe(true);
    expect(categories.has('meetup')).toBe(true);
    expect(categories.has('design')).toBe(true);
    expect(categories.has('tech_talk')).toBe(true);
    expect(categories.has('workshop')).toBe(true);
  });

  it('every event has future or valid ISO start date', () => {
    for (const event of events) {
      expect(() => new Date(event.startsAt).toISOString()).not.toThrow();
    }
  });
});
