import type {
  Event,
  EventInput,
  Profile,
  Reminder,
  ReminderOffset,
  ReminderWithEvent,
  ReportItem,
  ReviewDetail,
  ReviewLog,
} from '../types/index';

const TOKEN_KEY = 'raunaq:token';
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) ?? '';

export class ApiError extends Error {
  status: number;
  errors: Record<string, string>;

  constructor(status: number, message: string, errors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable
  }
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'You appear to be offline. Check your connection and try again.');
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await res.json()) as Record<string, unknown>;
  } catch {
    // non-JSON response
  }
  if (!res.ok) {
    throw new ApiError(
      res.status,
      typeof data.error === 'string' ? data.error : 'Something went wrong. Try again.',
      (data.errors as Record<string, string>) ?? {}
    );
  }
  return data as T;
}

export const api = {
  config: () => request<{ reviewTimeHours: number }>('/api/config'),

  // Auth
  requestCode: (email: string) =>
    request<{ ok: boolean; expiresInMinutes: number; devCode?: string }>('/api/auth/request-code', {
      method: 'POST',
      body: { email },
    }),
  verify: (email: string, code: string) =>
    request<{ token: string; user: Profile }>('/api/auth/verify', {
      method: 'POST',
      body: { email, code },
    }),
  signOut: () => request<{ ok: boolean }>('/api/auth/sign-out', { method: 'POST' }),

  // Profile
  me: () => request<{ user: Profile | null }>('/api/me'),
  updateMe: (patch: Partial<Pick<Profile, 'displayName' | 'defaultCity' | 'theme' | 'notificationMode'>>) =>
    request<{ user: Profile }>('/api/me', { method: 'PATCH', body: patch }),
  deleteMe: () => request<{ ok: boolean }>('/api/me', { method: 'DELETE' }),

  // Public
  events: () => request<{ events: Event[] }>('/api/events'),
  event: (id: string) => request<{ event: Event }>(`/api/events/${encodeURIComponent(id)}`),
  organizer: (id: string) =>
    request<{ organizer: { id: string; name: string; bio: string }; events: Event[] }>(
      `/api/organizers/${encodeURIComponent(id)}`
    ),

  // Submit / reports
  submitEvent: (input: EventInput) =>
    request<{ event: Event }>('/api/events', { method: 'POST', body: input }),
  createReport: (eventId: string, reason: string, note: string) =>
    request<{ ok: boolean }>('/api/reports', { method: 'POST', body: { eventId, reason, note } }),

  // Saved
  saved: () => request<{ eventIds: string[] }>('/api/saved'),
  save: (eventId: string) => request<{ ok: boolean }>(`/api/saved/${encodeURIComponent(eventId)}`, { method: 'POST' }),
  unsave: (eventId: string) =>
    request<{ ok: boolean }>(`/api/saved/${encodeURIComponent(eventId)}`, { method: 'DELETE' }),
  mergeSaved: (eventIds: string[]) =>
    request<{ ok: boolean }>('/api/saved/merge', { method: 'POST', body: { eventIds } }),

  // Reminders
  reminders: () => request<{ reminders: Reminder[] }>('/api/reminders'),
  setReminders: (eventId: string, offsets: ReminderOffset[]) =>
    request<{ ok: boolean }>(`/api/reminders/${encodeURIComponent(eventId)}`, {
      method: 'PUT',
      body: { offsets },
    }),

  // Review
  reviewQueue: (tab: 'pending' | 'rejected') =>
    request<{ events: Event[] }>(`/api/review/queue?tab=${tab}`),
  reviewDetail: (id: string) =>
    request<ReviewDetail & { log: ReviewLog[] }>(`/api/review/events/${encodeURIComponent(id)}`),
  reviewMeta: () => request<{ rejectReasons: string[] }>('/api/review/meta'),
  reviewApprove: (id: string) =>
    request<{ event: Event }>(`/api/review/events/${encodeURIComponent(id)}/approve`, { method: 'POST' }),
  reviewReject: (id: string, reason: string, note: string) =>
    request<{ event: Event }>(`/api/review/events/${encodeURIComponent(id)}/reject`, {
      method: 'POST',
      body: { reason, note },
    }),
  reviewRestore: (id: string) =>
    request<{ event: Event }>(`/api/review/events/${encodeURIComponent(id)}/restore`, { method: 'POST' }),
  reviewEdit: (id: string, input: EventInput) =>
    request<{ event: Event }>(`/api/review/events/${encodeURIComponent(id)}`, { method: 'PATCH', body: input }),
  reviewLog: () => request<{ log: ReviewLog[] }>('/api/review/log'),
  reviewReports: () => request<{ reports: ReportItem[] }>('/api/review/reports'),
  resolveReport: (id: string) =>
    request<{ ok: boolean }>(`/api/review/reports/${encodeURIComponent(id)}/resolve`, { method: 'POST' }),
};

export function withReminderEvents(
  reminders: Reminder[],
  events: Event[]
): ReminderWithEvent[] {
  const byId = new Map(events.map((e) => [e.id, e]));
  return reminders
    .map((r) => {
      const ev = byId.get(r.eventId);
      return ev ? { ...r, title: ev.title, startsAt: ev.startsAt } : null;
    })
    .filter((r): r is ReminderWithEvent => r !== null);
}
