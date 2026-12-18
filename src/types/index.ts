export type EventFormat = 'online' | 'in_person' | 'hybrid';
export type EventCategory =
  'hackathon' | 'competition' | 'meetup' | 'design' | 'tech_talk' | 'workshop';
export type EventStatus = 'pending' | 'approved' | 'rejected';
export type EventSource = 'submission' | 'seed';

export interface Event {
  id: string;
  title: string;
  category: EventCategory;
  format: EventFormat;
  city: string | null;
  venueOrUrl: string;
  startsAt: string;
  endsAt: string | null;
  timeZone: string;
  description: string;
  registrationUrl: string | null;
  isPaid: boolean;
  organizerId: string;
  status: EventStatus;
  source: EventSource;
  featured: boolean;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Organizer {
  id: string;
  name: string;
  bio: string;
  contactEmail: string;
}

export interface Submission {
  eventId: string;
  submitterContact: string;
  consentGiven: boolean;
}

export interface UserState {
  savedEventIds: string[];
  reminders: { eventId: string; offsets: ('1d' | '1h')[] }[];
  theme: 'light' | 'dark' | 'system';
  notifications: 'in_app' | 'in_app_and_browser';
  reviewerMode: boolean;
  reviewerName: string;
}

export interface ReviewLogEntry {
  id: string;
  eventId: string;
  action: 'approved' | 'edited' | 'rejected' | 'restored';
  reviewer: string;
  at: string;
  note: string | null;
}
