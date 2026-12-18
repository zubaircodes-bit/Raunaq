import type { Event } from '../types/index';

const ms = {
  day: 24 * 60 * 60 * 1000,
  hour: 60 * 60 * 1000,
} as const;

export function offsetMs(offset: '1d' | '1h'): number {
  return offset === '1d' ? ms.day : ms.hour;
}

export function reminderTime(event: Event, offset: '1d' | '1h'): number {
  return new Date(event.startsAt).getTime() - offsetMs(offset);
}

export interface DueReminder {
  eventId: string;
  offset: '1d' | '1h';
  event: Event;
  at: number;
}

export function getDueReminders(
  reminders: { eventId: string; offsets: ('1d' | '1h')[] }[],
  events: Event[],
  now: number
): DueReminder[] {
  const byId = new Map(events.map((e) => [e.id, e]));
  const due: DueReminder[] = [];
  for (const reminder of reminders) {
    const event = byId.get(reminder.eventId);
    if (!event) continue;
    for (const offset of reminder.offsets) {
      const at = reminderTime(event, offset);
      if (at <= now && at > now - ms.day) {
        due.push({ eventId: event.id, offset, event, at });
      }
    }
  }
  return due;
}

export function removeExpiredReminders(
  reminders: { eventId: string; offsets: ('1d' | '1h')[] }[],
  events: Event[],
  now: number
): { eventId: string; offsets: ('1d' | '1h')[] }[] {
  return reminders.filter((r) => {
    const event = events.find((e) => e.id === r.eventId);
    if (!event) return false;
    const start = new Date(event.startsAt).getTime();
    if (start <= now) return false;
    const offsets = r.offsets.filter((o) => reminderTime(event, o) > now);
    return offsets.length > 0;
  });
}
