import type { Event } from '../types';

export interface EventTag {
  label: string;
  filled: boolean;
}

export function normalizeTag(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toUpperCase();
}

export function buildTags(event: Event, ended = false): EventTag[] {
  const candidates: Array<[string, boolean]> = [
    [event.category.replace(/_/g, ' '), true],
    [event.format.replace(/_/g, ' '), false],
  ];

  // ONLINE is derived only from the event format, never from a venue/URL value.
  if (event.format === 'online' || event.format === 'hybrid') {
    candidates.push(['Online', false]);
  }

  const city = event.city?.trim();
  if (city) candidates.push([city, false]);
  if (ended) candidates.push(['Ended', false]);

  const seen = new Set<string>();
  return candidates.reduce<EventTag[]>((tags, [label, filled]) => {
    const normalized = normalizeTag(label);
    if (!normalized || seen.has(normalized)) return tags;
    seen.add(normalized);
    tags.push({ label: normalized, filled });
    return tags;
  }, []);
}
