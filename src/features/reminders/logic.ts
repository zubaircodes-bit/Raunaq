import type { Event, ReminderOffset, Reminder } from '../../types';
import { getReminderTime, isEventEnded } from '../../lib/dates';

export interface ReminderSchedule {
  eventId: string;
  offset: ReminderOffset;
  triggerTime: Date;
  notificationId: string;
}

export function getReminderOffsets(): ReminderOffset[] {
  return ['1d', '1h'];
}

export function getReminderLabel(offset: ReminderOffset): string {
  return offset === '1d' ? '1 day before' : '1 hour before';
}

export function calculateTriggerTime(event: Event, offset: ReminderOffset): Date {
  return getReminderTime(event.startsAt, offset);
}

export function isReminderValid(event: Event, offset: ReminderOffset, now: Date = new Date()): boolean {
  if (isEventEnded(event, now)) return false;
  const triggerTime = calculateTriggerTime(event, offset);
  return triggerTime.getTime() > now.getTime();
}

export function createReminderSchedule(event: Event, offset: ReminderOffset): ReminderSchedule {
  return {
    eventId: event.id,
    offset,
    triggerTime: calculateTriggerTime(event, offset),
    notificationId: `reminder-${event.id}-${offset}`,
  };
}

export function getReminderSchedules(event: Event, offsets: ReminderOffset[], now: Date = new Date()): ReminderSchedule[] {
  return offsets
    .filter(offset => isReminderValid(event, offset, now))
    .map(offset => createReminderSchedule(event, offset));
}

export function filterValidReminders(
  reminders: Reminder[],
  events: Event[],
  now: Date = new Date()
): Reminder[] {
  const eventMap = new Map(events.map(e => [e.id, e]));
  
  return reminders.filter(reminder => {
    const event = eventMap.get(reminder.eventId);
    if (!event) return false;
    if (isEventEnded(event, now)) return false;
    const triggerTime = getReminderTime(event.startsAt, reminder.offset);
    return triggerTime.getTime() > now.getTime();
  });
}

export function sortRemindersByTriggerTime(reminders: Reminder[], events: Event[]): Reminder[] {
  const eventMap = new Map(events.map(e => [e.id, e]));
  
  return [...reminders].sort((a, b) => {
    const eventA = eventMap.get(a.eventId);
    const eventB = eventMap.get(b.eventId);
    if (!eventA || !eventB) return 0;
    const timeA = getReminderTime(eventA.startsAt, a.offset).getTime();
    const timeB = getReminderTime(eventB.startsAt, b.offset).getTime();
    return timeA - timeB;
  });
}

export function getNextReminder(reminders: Reminder[], events: Event[], now: Date = new Date()): Reminder | null {
  const valid = filterValidReminders(reminders, events, now);
  if (valid.length === 0) return null;
  const sorted = sortRemindersByTriggerTime(valid, events);
  return sorted[0];
}

export function getRemindersForEvent(eventId: string, reminders: Reminder[]): Reminder[] {
  return reminders.filter(r => r.eventId === eventId);
}

export function hasReminderForOffset(eventId: string, offset: ReminderOffset, reminders: Reminder[]): boolean {
  return reminders.some(r => r.eventId === eventId && r.offset === offset);
}