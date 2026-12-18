import type { Event, Organizer } from '../../types';
import { isEventEnded, sortEventsByStartDate } from '../../lib/dates';

export interface OrganizerProfile extends Organizer {
  upcomingEvents: Event[];
  pastEventsCount: number;
}

export function getOrganizerProfile(organizer: Organizer, events: Event[]): OrganizerProfile {
  const organizerEvents = events.filter(e => e.organizerId === organizer.id && e.status === 'approved');
  const upcomingEvents = sortEventsByStartDate(
    organizerEvents.filter(e => !isEventEnded(e))
  );
  const pastEventsCount = organizerEvents.filter(e => isEventEnded(e)).length;

  return {
    ...organizer,
    upcomingEvents,
    pastEventsCount,
  };
}

export function getOrganizerUpcomingEvents(organizerId: string, events: Event[]): Event[] {
  return sortEventsByStartDate(
    events.filter(e => 
      e.organizerId === organizerId && 
      e.status === 'approved' && 
      !isEventEnded(e)
    )
  );
}

export function getOrganizerEventCounts(events: Event[], organizerId: string): {
  total: number;
  upcoming: number;
  past: number;
} {
  const organizerEvents = events.filter(e => e.organizerId === organizerId && e.status === 'approved');
  return {
    total: organizerEvents.length,
    upcoming: organizerEvents.filter(e => !isEventEnded(e)).length,
    past: organizerEvents.filter(e => isEventEnded(e)).length,
  };
}

export function formatOrganizerDisplayName(organizer: Organizer): string {
  return organizer.name;
}

export function hasUpcomingEvents(organizerId: string, events: Event[]): boolean {
  return events.some(e => 
    e.organizerId === organizerId && 
    e.status === 'approved' && 
    !isEventEnded(e)
  );
}