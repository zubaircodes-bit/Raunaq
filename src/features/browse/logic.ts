import type { Event, FilterState, EventCategory, EventFormat } from '../../types';
import { filterEvents, sortEventsByStartDate } from '../../lib/dates';

export interface BrowseFilters extends FilterState {
  search: string;
}

export function parseFilters(params: URLSearchParams): BrowseFilters {
  return {
    search: params.get('q') || '',
    cities: params.get('city') ? params.get('city')!.split(',') : [],
    categories: params.get('category') ? params.get('category')!.split(',') as EventCategory[] : [],
    formats: params.get('format') ? params.get('format')!.split(',') as EventFormat[] : [],
    dateRange: (params.get('date_range') as FilterState['dateRange']) || 'all',
    customStartDate: params.get('custom_start') || null,
    customEndDate: params.get('custom_end') || null,
    price: (params.get('price') as FilterState['price']) || 'any',
    showEnded: params.get('include_past') === 'true',
  };
}

export function filtersToParams(filters: BrowseFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) params.set('q', filters.search);
  if (filters.cities.length) params.set('city', filters.cities.join(','));
  if (filters.categories.length) params.set('category', filters.categories.join(','));
  if (filters.formats.length) params.set('format', filters.formats.join(','));
  if (filters.dateRange !== 'all') params.set('date_range', filters.dateRange);
  if (filters.customStartDate) params.set('custom_start', filters.customStartDate);
  if (filters.customEndDate) params.set('custom_end', filters.customEndDate);
  if (filters.price !== 'any') params.set('price', filters.price);
  if (filters.showEnded) params.set('include_past', 'true');
  return params;
}

export function filterAndSort(events: Event[], filters: BrowseFilters, now: Date = new Date()): Event[] {
  let filtered = filterEvents(events, { ...filters, search: filters.search }, now);
  filtered = sortEventsByStartDate(filtered);
  return filtered;
}

export function activeFilterChips(filters: BrowseFilters): Array<{ key: string; label: string; removable: boolean }> {
  const chips: Array<{ key: string; label: string; removable: boolean }> = [];

  if (filters.search) chips.push({ key: 'q', label: `Search: "${filters.search}"`, removable: true });
  filters.cities.forEach(city => chips.push({ key: `city:${city}`, label: city, removable: true }));
  filters.categories.forEach(cat => chips.push({ key: `category:${cat}`, label: cat.replace('_', ' '), removable: true }));
  filters.formats.forEach(fmt => chips.push({ key: `format:${fmt}`, label: fmt.replace('_', ' '), removable: true }));
  if (filters.dateRange !== 'all') chips.push({ key: 'date_range', label: filters.dateRange.replace('_', ' '), removable: true });
  if (filters.price !== 'any') chips.push({ key: 'price', label: filters.price === 'free' ? 'Free' : 'Paid', removable: true });
  if (filters.showEnded) chips.push({ key: 'include_past', label: 'Show ended', removable: true });

  return chips;
}

export function resultsLabel(count: number): string {
  return `${count} ${count === 1 ? 'event' : 'events'}`;
}

export function getEventStatus(event: Event, now: Date = new Date()): 'upcoming' | 'ongoing' | 'ended' {
  const start = new Date(event.startsAt).getTime();
  const end = event.endsAt ? new Date(event.endsAt).getTime() : start + 3 * 60 * 60 * 1000;
  const nowTime = now.getTime();

  if (nowTime < start) return 'upcoming';
  if (nowTime > end) return 'ended';
  return 'ongoing';
}

export function debounce<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let timeoutId: ReturnType<typeof setTimeout>;
  return ((...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  }) as T;
}