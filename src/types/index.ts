export type EventFormat = 'online' | 'in_person' | 'hybrid';
export type EventCategory =
  | 'hackathon'
  | 'competition'
  | 'meetup'
  | 'design'
  | 'tech_talk'
  | 'workshop';
export type EventStatus = 'pending' | 'approved' | 'rejected';
export type EventSource = 'submission' | 'seed';
export type TextDir = 'auto' | 'ltr' | 'rtl';
export type ReminderOffset = '1d' | '1h';
export type UserRole = 'user' | 'reviewer' | 'admin';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ReviewAction = 'approve' | 'reject' | 'edit' | 'restore';

export interface FilterState {
  cities: string[];
  categories: EventCategory[];
  formats: EventFormat[];
  dateRange: 'all' | 'this_week' | 'this_month' | 'custom';
  customStartDate: string | null;
  customEndDate: string | null;
  price: 'free' | 'paid' | 'any';
  showEnded: boolean;
}

export interface EventFormValues {
  title: string;
  category: EventCategory | '';
  format: EventFormat | '';
  city: string | null;
  venueOrUrl: string;
  startsAt: string;
  endsAt: string | null;
  timeZone: string;
  description: string;
  registrationUrl: string | null;
  bannerUrl?: string | null;
  organizerName: string;
  contact: string;
  consent: boolean;
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface SavedEvent {
  userId: string;
  eventId: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  titleDir?: TextDir;
  category: EventCategory;
  format: EventFormat;
  city: string | null;
  venueOrUrl: string;
  startsAt: string;
  endsAt: string | null;
  timeZone: string;
  description: string;
  descriptionDir?: TextDir;
  registrationUrl: string | null;
  websiteUrl?: string | null;
  bannerUrl?: string | null;
  isPaid: boolean;
  organizerId: string;
  organizerName?: string;
  organizerBio?: string;
  status: EventStatus;
  source: EventSource;
  featured: boolean;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: string | null;
}

export interface Organizer {
  id: string;
  name: string;
  bio: string;
  contactEmail?: string;
  createdAt: string;
}

export interface Submission {
  eventId: string;
  submitterContact: string;
  consentGiven: boolean;
}

export interface UserState {
  savedEventIds: string[];
  reminders: { eventId: string; offsets: ReminderOffset[] }[];
  theme: 'light' | 'dark' | 'system';
  notifications: 'in_app' | 'in_app_and_browser';
  reviewerMode: boolean;
  reviewerName: string;
}

export interface ReviewLogEntry {
  id: string;
  eventId: string;
  action: 'approved' | 'edited' | 'rejected' | 'restored' | 'report_resolved';
  reviewer: string;
  at: string;
  note: string | null;
}

/* ---------- Backend models ---------- */

export type ProfileRole = 'user' | 'reviewer' | 'admin';
export type ThemePref = 'light' | 'dark' | 'system';
export type NotificationMode = 'in_app' | 'in_app_and_browser' | 'off' | 'push';

export interface Profile {
  id: string;
  maskedEmail: string;
  displayName: string | null;
  role: ProfileRole;
  blocked: boolean;
  blockReason: string | null;
  defaultCity: string | null;
  theme: ThemePref;
  notificationMode: NotificationMode;
  createdAt?: string;
}

export interface Reminder {
  id: string;
  userId: string;
  eventId: string;
  offset: ReminderOffset;
  createdAt: string;
  sentAt: string | null;
}

export interface ReminderWithEvent extends Reminder {
  title: string;
  startsAt: string;
}

export interface ReviewLog {
  id: string;
  eventId?: string;
  eventTitle?: string | null;
  action: string;
  reviewerId: string;
  note: string | null;
  createdAt: string;
}

export interface ReviewDetail {
  event: Event;
  private: {
    submitterContact: string;
    consentGiven: boolean;
    createdAt: string;
  } | null;
  log: ReviewLog[];
}

export interface ReportItem {
  id: string;
  eventId: string;
  eventTitle: string;
  reason: string;
  note: string | null;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface EventInput {
  title: string;
  category: EventCategory | '';
  format: EventFormat | '';
  city: string | null;
  venueOrUrl: string;
  startsAt: string;
  endsAt: string | null;
  timeZone: string;
  description: string;
  registrationUrl: string | null;
  bannerUrl?: string | null;
  organizerName: string;
  contact?: string;
  consent?: boolean;
}
