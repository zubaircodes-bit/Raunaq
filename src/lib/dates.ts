import type { Event, EventCategory, EventFormat } from '../types';

export const PAKISTAN_TIME_ZONE = 'Asia/Karachi';
export const TIME_ZONES = [
  'Asia/Karachi',
  'Asia/Dubai',
  'Asia/Kolkata',
  'UTC',
  'Europe/London',
  'America/New_York',
];

export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
}

export function formatTime(date: Date | string, timeZone?: string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  });
}

export function formatDateTime(date: Date | string, timeZone?: string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${formatDate(d)} at ${formatTime(d, timeZone)}`;
}

export function getDayMonth(date: Date | string, timeZone?: string): { day: string; month: string } {
  const d = typeof date === 'string' ? new Date(date) : date;
  const formatter = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone,
  });
  const parts = formatter.formatToParts(d);
  const day = parts.find(p => p.type === 'day')?.value || '';
  const month = parts.find(p => p.type === 'month')?.value || '';
  return { day, month: month.toUpperCase() };
}

export function getRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMs < 0) {
    const pastDays = Math.floor(-diffMs / (1000 * 60 * 60 * 24));
    if (pastDays > 0) return `${pastDays}d ago`;
    const pastHours = Math.floor(-diffMs / (1000 * 60 * 60));
    if (pastHours > 0) return `${pastHours}h ago`;
    return 'Just now';
  }

  if (diffDays > 0) return `${diffDays}d`;
  if (diffHours > 0) return `${diffHours}h`;
  if (diffMinutes > 0) return `${diffMinutes}m`;
  return 'Now';
}

export function isEventEnded(event: Event, now: Date = new Date()): boolean {
  const endTime = event.endsAt ? new Date(event.endsAt).getTime() : new Date(event.startsAt).getTime() + 3 * 60 * 60 * 1000;
  return now.getTime() > endTime;
}

export function isEventUpcoming(event: Event): boolean {
  return new Date(event.startsAt).getTime() > Date.now();
}

export function isEventPast(event: Event): boolean {
  return new Date(event.startsAt).getTime() < Date.now();
}

export function sortEventsByStartDate(events: Event[]): Event[] {
  return [...events].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

export function filterEvents(
  events: Event[],
  filters: {
    cities?: string[];
    categories?: EventCategory[];
    formats?: EventFormat[];
    dateRange?: 'this_week' | 'this_month' | 'custom' | 'all';
    customStartDate?: string | null;
    customEndDate?: string | null;
    price?: 'free' | 'paid' | 'any';
    showEnded?: boolean;
    search?: string;
    status?: 'approved' | 'pending' | 'rejected' | 'all';
  },
  now: Date = new Date()
): Event[] {
  let filtered = [...events];

  // Default to approved events only
  const statusFilter = filters.status || 'approved';
  if (statusFilter !== 'all') {
    filtered = filtered.filter(e => e.status === statusFilter);
  }

  if (filters.cities && filters.cities.length > 0) {
    filtered = filtered.filter(e => e.city && filters.cities!.includes(e.city));
  }

  if (filters.categories && filters.categories.length > 0) {
    filtered = filtered.filter(e => filters.categories!.includes(e.category));
  }

  if (filters.formats && filters.formats.length > 0) {
    filtered = filtered.filter(e => filters.formats!.includes(e.format));
  }

  if (filters.price === 'free') {
    filtered = filtered.filter(e => !e.isPaid);
  } else if (filters.price === 'paid') {
    filtered = filtered.filter(e => e.isPaid);
  }

  if (!filters.showEnded) {
    filtered = filtered.filter(e => !isEventEnded(e, now));
  }

  if (filters.dateRange && filters.dateRange !== 'all') {
    const now = new Date();
    let start: Date;
    let end: Date;

    if (filters.dateRange === 'this_week') {
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
      end = new Date(now);
      end.setDate(end.getDate() + 7);
      end.setHours(23, 59, 59, 999);
    } else if (filters.dateRange === 'this_month') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (filters.dateRange === 'custom' && filters.customStartDate && filters.customEndDate) {
      start = new Date(filters.customStartDate);
      end = new Date(filters.customEndDate);
      end.setHours(23, 59, 59, 999);
    } else {
      return filtered;
    }

    filtered = filtered.filter(e => {
      const eventStart = new Date(e.startsAt).getTime();
      return eventStart >= start.getTime() && eventStart <= end.getTime();
    });
  }

  if (filters.search) {
    const query = filters.search.toLowerCase().trim();
    filtered = filtered.filter(e =>
      e.title.toLowerCase().includes(query) ||
      e.organizerId.toLowerCase().includes(query) ||
      (e.city && e.city.toLowerCase().includes(query)) ||
      e.category.toLowerCase().includes(query)
    );
  }

  return filtered;
}

export function generateICS(event: Event): string {
  const dtStart = new Date(event.startsAt).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const dtEnd = event.endsAt
    ? new Date(event.endsAt).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    : new Date(new Date(event.startsAt).getTime() + 2 * 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const uid = `${event.id}@raunaq.app`;

  const description = [
    event.description,
    '',
    `Category: ${event.category.replace('_', ' ')}`,
    `Format: ${event.format.replace('_', ' ')}`,
    event.city ? `City: ${event.city}` : '',
    `Venue/Link: ${event.venueOrUrl}`,
    event.registrationUrl ? `Registration: ${event.registrationUrl}` : '',
    `Time zone: ${event.timeZone}`,
    '',
    `View event: https://raunaq.app/events/${event.id}`,
  ].filter(Boolean).join('\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Raunaq//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${description.replace(/\n/g, '\\n')}`,
    `LOCATION:${event.city ? `${event.city}, ` : ''}${event.venueOrUrl}`,
    event.registrationUrl ? `URL:${event.registrationUrl}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadICS(event: Event, filename?: string): void {
  const ics = generateICS(event);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${event.title.replace(/[^a-z0-9]/gi, '_')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getReminderTime(eventStart: string, offset: '1d' | '1h'): Date {
  const start = new Date(eventStart).getTime();
  const offsetMs = offset === '1d' ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000;
  return new Date(start - offsetMs);
}

export function formatTimeZoneAbbreviation(timeZone: string): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
  });
  const parts = formatter.formatToParts(now);
  const tzPart = parts.find(p => p.type === 'timeZoneName');
  return tzPart?.value || timeZone;
}

export function getUserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function isSameTimeZone(eventTimeZone: string): boolean {
  const userTZ = getUserTimeZone();
  return userTZ === eventTimeZone;
}

export function getEventById(_id: string): Event | undefined {
  return undefined;
}

export function getApprovedEvents(): Event[] {
  return [];
}

export function getPendingEvents(): Event[] {
  return [];
}