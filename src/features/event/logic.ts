import type { Event, ReminderOffset } from '../../types';
import { isEventEnded, generateICS, getReminderTime, formatDate, formatTime, getDayMonth } from '../../lib/dates';

export interface EventDetailActions {
  onSave: () => void;
  onUnsave: () => void;
  onReminderToggle: (offset: ReminderOffset) => void;
  onCalendarExport: () => void;
  onShare: () => Promise<void>;
  onRegistrationLink: () => void;
}

export function getEventStatus(event: Event, now: Date = new Date()): 'upcoming' | 'ongoing' | 'ended' {
  return isEventEnded(event, now) ? 'ended' : 'upcoming';
}

export function getReminderTimes(event: Event, offsets: ReminderOffset[]): Array<{ offset: ReminderOffset; time: Date; label: string }> {
  return offsets.map(offset => {
    const time = getReminderTime(event.startsAt, offset);
    return {
      offset,
      time,
      label: offset === '1d' ? '1 day before' : '1 hour before',
    };
  });
}

export function generateEventICS(event: Event): string {
  return generateICS(event);
}

export function getShareContent(event: Event): { title: string; message: string; url: string } {
  return {
    title: event.title,
    message: `Check out this event: ${event.title}\n${formatDate(event.startsAt)} at ${formatTime(event.startsAt, event.timeZone)}\nhttps://raunaq.app/events/${event.id}`,
    url: `https://raunaq.app/events/${event.id}`,
  };
}

export function getCalendarShareContent(event: Event): { title: string; message: string; url: string } {
  const ics = generateICS(event);
  return {
    title: event.title,
    message: `${event.title}\n${formatDate(event.startsAt)} at ${formatTime(event.startsAt, event.timeZone)}`,
    url: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
  };
}

export function canSaveEvent(event: Event, now: Date = new Date()): boolean {
  return event.status === 'approved' && !isEventEnded(event, now);
}

export function canSetReminder(event: Event, now: Date = new Date()): boolean {
  return event.status === 'approved' && !isEventEnded(event, now);
}

export function getEventDateParts(event: Event, timeZone?: string): { day: string; month: string } {
  return getDayMonth(event.startsAt, timeZone);
}

export function formatEventDateTime(event: Event, timeZone?: string): string {
  return `${formatDate(event.startsAt, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone })} at ${formatTime(event.startsAt, timeZone)}`;
}