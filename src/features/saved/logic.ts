import type { Event, SavedEvent } from '../../types';
import { isEventEnded, sortEventsByStartDate } from '../../lib/dates';

export interface SavedEventWithDetails extends SavedEvent {
  event: Event;
  hasReminder: boolean;
}

export function getSavedEventIds(savedEvents: SavedEvent[]): string[] {
  return savedEvents.map(se => se.eventId);
}

export function enrichSavedEvents(
  savedEvents: SavedEvent[],
  allEvents: Event[],
  reminders: Array<{ eventId: string; offset: '1d' | '1h' }>
): SavedEventWithDetails[] {
  const reminderMap = new Map<string, Set<string>>();
  reminders.forEach(r => {
    if (!reminderMap.has(r.eventId)) {
      reminderMap.set(r.eventId, new Set());
    }
    reminderMap.get(r.eventId)!.add(r.offset);
  });

  return savedEvents
    .map(se => {
      const event = allEvents.find(e => e.id === se.eventId);
      if (!event) return null;
      return {
        ...se,
        event,
        hasReminder: reminderMap.has(se.eventId),
      };
    })
    .filter((se): se is SavedEventWithDetails => se !== null);
}

export function splitSavedEvents(
  savedEvents: SavedEventWithDetails[],
  now: Date = new Date()
): { upcoming: SavedEventWithDetails[]; ended: SavedEventWithDetails[] } {
  const upcoming: SavedEventWithDetails[] = [];
  const ended: SavedEventWithDetails[] = [];

  for (const se of savedEvents) {
    if (isEventEnded(se.event, now)) {
      ended.push(se);
    } else {
      upcoming.push(se);
    }
  }

  return {
    upcoming: sortEventsByStartDate(upcoming.map(se => se.event)).map(e => 
      savedEvents.find(se => se.event.id === e.id)!
    ),
    ended: sortEventsByStartDate(ended.map(se => se.event)).map(e => 
      savedEvents.find(se => se.event.id === e.id)!
    ),
  };
}

export function mergeSavedEvents(
  localSaved: string[],
  remoteSaved: SavedEvent[]
): SavedEvent[] {
  const remoteIds = new Set(remoteSaved.map(se => se.eventId));
  const merged = [...remoteSaved];

  for (const eventId of localSaved) {
    if (!remoteIds.has(eventId)) {
      merged.push({
        userId: '',
        eventId,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return merged;
}

export function createOptimisticSaved(eventId: string, userId: string): SavedEvent {
  return {
    userId,
    eventId,
    createdAt: new Date().toISOString(),
  };
}

export function isEventSaved(eventId: string, savedEventIds: string[]): boolean {
  return savedEventIds.includes(eventId);
}