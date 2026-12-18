import type { Event, EventCategory, EventFormat } from '../types';

export function getFilterOptions(events: Event[]) {
  const cities = [...new Set(events.map((e) => e.city).filter(Boolean))] as string[];
  const categories = [...new Set(events.map((e) => e.category))] as EventCategory[];
  const formats = [...new Set(events.map((e) => e.format))] as EventFormat[];
  return { cities, categories, formats };
}
