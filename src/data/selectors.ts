import type { Event } from '../types/index';

export interface EventFilters {
  query?: string;
  city?: string | null;
  category?: string;
  format?: string;
  dateRange?: 'this_week' | 'this_month' | 'custom';
  customStart?: string;
  customEnd?: string;
  price?: 'free' | 'paid' | 'any';
  includePast?: boolean;
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export function sortByStartAsc(events: Event[]): Event[] {
  return [...events].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );
}

export function filterEvents(events: Event[], filters: EventFilters): Event[] {
  const todayStart = startOfToday();
  const oneWeekFromNow = new Date(todayStart.getTime() + 7 * 24 * 60 * 60 * 1000);
  const oneMonthFromNow = new Date(todayStart.getTime() + 30 * 24 * 60 * 60 * 1000);

  return events.filter((event) => {
    const start = new Date(event.startsAt);
    const isPast = start < todayStart;

    // Hide past events by default
    if (!filters.includePast && isPast) return false;

    // Search query: matches title, organizer name (not stored on event), city, category
    if (filters.query) {
      const q = filters.query.toLowerCase();
      const haystack = [event.title, event.city ?? '', event.category].join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    // City filter
    if (filters.city !== undefined && filters.city !== null) {
      if (filters.city === 'Online') {
        if (event.format !== 'online' || event.city !== null) return false;
      } else if (filters.city === 'Other Pakistani cities') {
        const main = ['Lahore', 'Karachi', 'Islamabad'];
        if (!event.city || main.includes(event.city)) return false;
      } else {
        if (event.city !== filters.city) return false;
      }
    }

    // Category filter
    if (filters.category && event.category !== filters.category) return false;

    // Format filter
    if (filters.format && event.format !== filters.format) return false;

    // Date range filter
    if (filters.dateRange) {
      if (filters.dateRange === 'this_week') {
        if (!(start >= todayStart && start <= oneWeekFromNow)) return false;
      } else if (filters.dateRange === 'this_month') {
        if (!(start >= todayStart && start <= oneMonthFromNow)) return false;
      } else if (filters.dateRange === 'custom') {
        if (filters.customStart && start < new Date(filters.customStart)) return false;
        if (filters.customEnd && start > new Date(filters.customEnd)) return false;
      }
    }

    // Price filter
    if (filters.price) {
      if (filters.price === 'free' && event.isPaid) return false;
      if (filters.price === 'paid' && !event.isPaid) return false;
    }

    return true;
  });
}

export function searchEvents(events: Event[], query: string): Event[] {
  return filterEvents(events, { query, includePast: false });
}

export function getEventById(events: Event[], id: string): Event | undefined {
  return events.find((e) => e.id === id);
}

export function getApprovedEvents(events: Event[]): Event[] {
  return events.filter((e) => e.status === 'approved');
}

export function getPendingEvents(events: Event[]): Event[] {
  return events.filter((e) => e.status === 'pending');
}

export function getRejectedEvents(events: Event[]): Event[] {
  return events.filter((e) => e.status === 'rejected');
}

export function getSavedEvents(events: Event[], savedIds: string[]): Event[] {
  const savedSet = new Set(savedIds);
  const filtered = events.filter((e) => savedSet.has(e.id));
  return sortByStartAsc(filtered);
}

export function getEventStatusLabel(status: string): string {
  switch (status) {
    case 'approved':
      return 'Approved';
    case 'pending':
      return 'Pending';
    case 'rejected':
      return 'Rejected';
    default:
      return status;
  }
}

export function isEventPast(event: Event): boolean {
  return new Date(event.startsAt) < startOfToday();
}

export function countResults(events: Event[]): number {
  return events.length;
}
