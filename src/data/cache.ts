import type { Event } from '../types/index';

const CACHE_KEY = 'raunaq:events-cache';

export interface EventsCache {
  events: Event[];
  savedAt: string;
}

export function saveEventsCache(events: Event[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ events, savedAt: new Date().toISOString() }));
  } catch {
    // storage may be full or blocked
  }
}

export function loadEventsCache(): EventsCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EventsCache;
    if (!Array.isArray(parsed.events)) return null;
    return parsed;
  } catch {
    return null;
  }
}
