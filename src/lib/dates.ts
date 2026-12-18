import type { Event } from '../types/index';

const pad = (n: number) => String(n).padStart(2, '0');

export function formatZoned(iso: string, timeZone: string): string {
  return new Date(iso).toLocaleString(undefined, {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'shortOffset',
  });
}

export function formatIcs(iso: string): string {
  const d = new Date(iso);
  return (
    pad(d.getUTCFullYear()) +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    'T' +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    'Z'
  );
}

export function generateIcs(event: Event, baseUrl = window.location.origin): string {
  const start = formatIcs(event.startsAt);
  const end = event.endsAt ? formatIcs(event.endsAt) : start;
  const now = formatIcs(new Date().toISOString());
  const description = (event.description || '').replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Raunaq//Event Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@raunaq.example.com`,
    `DTSTAMP:${now}Z`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${event.city ?? 'Online'}`,
    `URL:${baseUrl}/events/${event.id}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function isEventPast(event: Event): boolean {
  return new Date(event.startsAt) < new Date();
}

export function startsToday(event: Event): boolean {
  const d = new Date(event.startsAt);
  const today = new Date();
  return d.toDateString() === today.toDateString();
}

export function startsWithin(event: Event, minutes: number): boolean {
  const start = new Date(event.startsAt).getTime();
  const now = Date.now();
  return start >= now && start - now <= minutes * 60 * 1000;
}
