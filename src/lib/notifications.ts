import type { Event, ReminderOffset } from '../types';

export interface Notification {
  id: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  trigger?: Date | number;
}

export const NOTIFICATION_CHANNELS = {
  reminders: 'reminders',
  eventUpdates: 'event_updates',
  reviewQueue: 'review_queue',
} as const;

export async function scheduleEventReminders(
  event: Event,
  offsets: ReminderOffset[]
): Promise<string[]> {
  const notificationIds: string[] = [];

  for (const offset of offsets) {
    const triggerTime = getReminderTime(event.startsAt, offset);
    const now = Date.now();

    if (triggerTime.getTime() <= now) continue;

    const id = `reminder-${event.id}-${offset}`;
    notificationIds.push(id);
  }

  return notificationIds;
}

export function getReminderTime(eventStart: string, offset: ReminderOffset): Date {
  const start = new Date(eventStart).getTime();
  const offsetMs = offset === '1d' ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000;
  return new Date(start - offsetMs);
}

export async function cancelEventReminders(_eventId: string): Promise<void> {
}

export async function scheduleLocalNotification(
  _title: string,
  _body: string,
  _trigger: Date | number,
  _data?: Record<string, any>
): Promise<string> {
  const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return id;
}

export async function cancelNotification(_notificationId: string): Promise<void> {
}

export async function cancelAllNotifications(): Promise<void> {
}

export async function getPendingNotifications(): Promise<Notification[]> {
  return [];
}

export function createEventReminderNotification(event: Event, offset: ReminderOffset): Omit<Notification, 'trigger'> {
  const timeStr = offset === '1d' ? '1 day' : '1 hour';
  return {
    id: `reminder-${event.id}-${offset}`,
    title: 'Event Reminder',
    body: `"${event.title}" starts in ${timeStr}`,
    data: { eventId: event.id, type: 'reminder', offset },
  };
}

export function createEventApprovedNotification(event: Event): Omit<Notification, 'trigger'> {
  return {
    id: `approved-${event.id}`,
    title: 'Event Approved',
    body: `Your event "${event.title}" has been approved and is now live!`,
    data: { eventId: event.id, type: 'approved' },
  };
}

export function createEventRejectedNotification(event: Event, reason: string): Omit<Notification, 'trigger'> {
  return {
    id: `rejected-${event.id}`,
    title: 'Event Not Approved',
    body: `Your event "${event.title}" was not approved: ${reason}`,
    data: { eventId: event.id, type: 'rejected', reason },
  };
}

export function createReviewQueueNotification(count: number): Omit<Notification, 'trigger'> {
  return {
    id: `review-queue-${Date.now()}`,
    title: 'Review Queue Updated',
    body: `${count} new submission${count !== 1 ? 's' : ''} awaiting review`,
    data: { type: 'review_queue', count },
  };
}