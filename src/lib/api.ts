import { supabase } from './supabase';
import type { Event, EventInput, Profile, Reminder, ReminderOffset, ReminderWithEvent, ReviewLog, ReviewDetail, ReportItem } from '../types/index';

export class ApiError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// Session is managed by supabase-js (persisted in localStorage by the client).
// These helpers are kept for API compatibility.
export function getSessionId(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem('supabase.auth.token') ? 'supabase' : null;
}

export function setSessionId(_sessionId: string | null): void {
  // session handled by supabase-js; no-op for compatibility
}

async function getSessionData(): Promise<{ userId: string; accessToken: string } | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session) return null;
  return { userId: data.session.user.id, accessToken: data.session.access_token };
}

async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw new ApiError(error.message);
  return data ? rowToProfile(data) : null;
}

function rowToProfile(row: any): Profile {
  return {
    id: row.id,
    maskedEmail: row.masked_email ?? '',
    displayName: row.display_name ?? null,
    role: row.role ?? 'user',
    blocked: row.blocked ?? false,
    blockReason: row.block_reason ?? null,
    defaultCity: row.default_city ?? null,
    theme: (row.theme as Profile['theme']) ?? 'system',
    notificationMode: (row.notification_mode as Profile['notificationMode']) ?? 'in_app',
    createdAt: row.created_at,
  };
}

function rowToEvent(row: any): Event {
  const org = Array.isArray(row.organizers) ? row.organizers[0] : row.organizers;
  return {
    id: row.id,
    title: row.title,
    category: row.category as Event['category'],
    format: row.format as Event['format'],
    city: row.city ?? null,
    venueOrUrl: row.venue_or_url,
    startsAt: row.starts_at,
    endsAt: row.ends_at ?? null,
    timeZone: row.time_zone ?? 'Asia/Karachi',
    description: row.description,
    registrationUrl: row.registration_url ?? null,
    websiteUrl: row.website_url ?? null,
    bannerUrl: row.banner_url ?? null,
    isPaid: row.is_paid ?? false,
    organizerId: row.organizer_id,
    organizerName: org?.name ?? undefined,
    organizerBio: org?.bio ?? undefined,
    status: row.status as Event['status'],
    source: (row.source ?? 'submission') as Event['source'],
    featured: row.featured ?? false,
    rejectionReason: row.rejection_reason ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    createdBy: row.created_by ?? null,
  };
}

// ---- Auth ----

export async function signOut(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch {
    // Ignore network errors on sign-out
  }
}

export async function sendSignInCode(email: string): Promise<{ success: boolean; message: string }> {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } });
  if (error) {
    if (error.message.toLowerCase().includes('blocked')) throw new ApiError('Account blocked');
    throw new ApiError(error.message);
  }
  // Supabase sends a magic link / OTP depending on config. The app expects a 6-digit code.
  return { success: true, message: 'Code sent to your email.' };
}

export async function verifySignInCode(email: string, code: string): Promise<{ success: boolean; sessionId?: string; user?: any }> {
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  if (error) throw new ApiError(error.message.includes('blocked') ? 'Account blocked' : 'Invalid code');
  const userId = data.session?.user.id;
  const profile = userId ? await getProfile(userId) : null;
  return {
    success: true,
    sessionId: data.session?.access_token ?? 'supabase',
    user: profile
      ? {
          id: profile.id,
          email: data.session?.user.email ?? '',
          displayName: profile.displayName ?? '',
          role: profile.role,
          blocked: false,
        }
      : {
          id: userId ?? '',
          email: data.session?.user.email ?? '',
          displayName: '',
          role: 'user',
          blocked: false,
        },
  };
}

export async function fetchCurrentUser(): Promise<{ user: any }> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new ApiError(error.message);
  const session = data.session;
  if (!session) throw new ApiError('Not authenticated');
  const profile = await getProfile(session.user.id);
  return {
    user: profile
      ? {
          id: profile.id,
          email: session.user.email ?? '',
          displayName: profile.displayName ?? '',
          role: profile.role,
          blocked: profile.blocked,
          blockReason: profile.blockReason,
        }
      : {
          id: session.user.id,
          email: session.user.email ?? '',
          displayName: '',
          role: 'user',
          blocked: false,
          blockReason: null,
        },
  };
}

// ---- Events ----

export async function uploadBanner(file: File, userId: string): Promise<string> {
  const fileName = `${userId}/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
  const { error } = await supabase.storage.from('event-banners').upload(fileName, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw new ApiError(error.message);
  const { data } = supabase.storage.from('event-banners').getPublicUrl(fileName);
  return data.publicUrl;
}

export async function updateEvent(
  eventId: string,
  organizerId: string,
  data: {
    title: string;
    category: Event['category'];
    format: Event['format'];
    city: string | null;
    venueOrUrl: string;
    startsAt: string;
    endsAt: string | null;
    timeZone: string;
    description: string;
    registrationUrl: string | null;
    bannerUrl: string | null;
    organizerName: string;
  }
): Promise<Event> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');

  if (data.organizerName) {
    const { error: orgError } = await supabase
      .from('organizers')
      .update({ name: data.organizerName })
      .eq('id', organizerId);
    if (orgError) throw new ApiError(orgError.message);
  }

  const { data: eventRow, error: eventError } = await supabase
    .from('events')
    .update({
      title: data.title,
      category: data.category,
      format: data.format,
      city: data.city,
      venue_or_url: data.venueOrUrl,
      starts_at: data.startsAt,
      ends_at: data.endsAt ?? null,
      time_zone: data.timeZone ?? 'Asia/Karachi',
      description: data.description,
      registration_url: data.registrationUrl ?? null,
      banner_url: data.bannerUrl ?? null,
    })
    .eq('id', eventId)
    .select('*, organizers(name, bio)')
    .single();
  if (eventError) throw new ApiError(eventError.message);

  return rowToEvent(eventRow);
}

export async function deleteEvent(eventId: string): Promise<void> {
  const { error } = await supabase.from('events').delete().eq('id', eventId);
  if (error) throw new ApiError(error.message);
}

export async function fetchEvents(_sessionId: string | null): Promise<Event[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*, organizers(name, bio)')
    .eq('status', 'approved')
    .order('starts_at', { ascending: true });
  if (error) throw new ApiError(error.message);
  return (data ?? []).map((row) => rowToEvent({ ...row, organizer_name: row.organizers?.[0]?.name ?? null, organizer_bio: row.organizers?.[0]?.bio ?? null }));
}

export async function fetchEventById(id: string): Promise<Event | undefined> {
  const { data, error } = await supabase
    .from('events')
    .select('*, organizers(name, bio)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new ApiError(error.message);
  return data ? rowToEvent(data) : undefined;
}

export async function submitEvent(data: EventInput & { bannerUrl?: string | null }, _sessionId?: string): Promise<{ event: Event }> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');

  const organizerName = data.organizerName?.trim() || 'Anonymous';

  // Reuse an existing organizer owned by the current user, or create one.
  let organizerId: string;
  const { data: existing } = await supabase
    .from('organizers')
    .select('id')
    .eq('created_by', userId)
    .maybeSingle();

  if (existing?.id) {
    organizerId = existing.id;
    // Keep the organizer name current for future submissions.
    const { error: orgError } = await supabase
      .from('organizers')
      .update({ name: organizerName })
      .eq('id', organizerId);
    if (orgError) throw new ApiError(orgError.message);
  } else {
    const { data: inserted, error: orgError } = await supabase
      .from('organizers')
      .insert({ name: organizerName, created_by: userId })
      .select('id')
      .single();
    if (orgError) throw new ApiError(orgError.message);
    organizerId = inserted.id;
  }

  const { data: eventRow, error: eventError } = await supabase
    .from('events')
    .insert({
      title: data.title,
      category: data.category,
      format: data.format,
      city: data.city,
      venue_or_url: data.venueOrUrl,
      starts_at: data.startsAt,
      ends_at: data.endsAt ?? null,
      time_zone: data.timeZone ?? 'Asia/Karachi',
      description: data.description,
      registration_url: data.registrationUrl ?? null,
      banner_url: data.bannerUrl ?? null,
      is_paid: false,
      organizer_id: organizerId,
      status: 'approved',
      source: 'submission',
      featured: false,
      rejection_reason: null,
      created_by: userId,
    })
    .select()
    .single();
  if (eventError) throw new ApiError(eventError.message);

  const { error: privError } = await supabase
    .from('submissions_private')
    .insert({ event_id: eventRow.id, submitter_contact: (data as any).contact ?? '', consent_given: !!data.consent });
  if (privError) throw new ApiError(privError.message);

  return { event: rowToEvent({ ...eventRow, organizers: [{ name: organizerName, bio: null }] }) };
}

export async function updateEventStatus(
  eventId: string,
  status: string,
  rejectionReason?: string,
  _sessionId?: string
): Promise<any> {
  const { data, error } = await supabase
    .from('events')
    .update({ status, rejection_reason: rejectionReason ?? null })
    .eq('id', eventId)
    .select()
    .single();
  if (error) throw new ApiError(error.message);
  return data;
}

export async function addReviewLog(eventId: string, action: string, note: string | null, _sessionId?: string): Promise<void> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { error } = await supabase.from('review_log').insert({ event_id: eventId, reviewer_id: userId, action, note });
  if (error) throw new ApiError(error.message);
}

// ---- Saved events ----

export async function fetchSavedEvents(_sessionId: string | null): Promise<string[]> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { data, error } = await supabase.from('saved_events').select('event_id').eq('user_id', userId);
  if (error) throw new ApiError(error.message);
  return (data ?? []).map((r: any) => r.event_id);
}

export async function toggleSavedEvent(eventId: string, _sessionId?: string): Promise<void> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { data: existing, error: selError } = await supabase
    .from('saved_events')
    .select('event_id')
    .eq('user_id', userId)
    .eq('event_id', eventId)
    .maybeSingle();
  if (selError) throw new ApiError(selError.message);
  if (existing) {
    const { error } = await supabase.from('saved_events').delete().eq('user_id', userId).eq('event_id', eventId);
    if (error) throw new ApiError(error.message);
  } else {
    const { error } = await supabase.from('saved_events').insert({ user_id: userId, event_id: eventId });
    if (error) throw new ApiError(error.message);
  }
}

export async function unsaveEvent(eventId: string, _sessionId?: string): Promise<void> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { error } = await supabase.from('saved_events').delete().eq('user_id', userId).eq('event_id', eventId);
  if (error) throw new ApiError(error.message);
}

// ---- Reminders ----

export async function fetchReminders(_sessionId: string | null): Promise<Reminder[]> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { data, error } = await supabase.from('reminders').select('*').eq('user_id', userId);
  if (error) throw new ApiError(error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id,
    userId: r.user_id,
    eventId: r.event_id,
    offset: r.offset as ReminderOffset,
    createdAt: r.created_at,
    sentAt: r.sent_at ?? null,
  }));
}

export async function addReminder(eventId: string, offset: string, _sessionId?: string): Promise<void> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { error } = await supabase.from('reminders').insert({ user_id: userId, event_id: eventId, offset });
  if (error) throw new ApiError(error.message);
}

export async function removeReminder(eventId: string, offset: string, _sessionId?: string): Promise<void> {
  const session = await getSessionData();
  const userId = session?.userId;
  if (!userId) throw new ApiError('Not authenticated');
  const { error } = await supabase
    .from('reminders')
    .delete()
    .eq('user_id', userId)
    .eq('event_id', eventId)
    .eq('offset', offset);
  if (error) throw new ApiError(error.message);
}

export function withReminderEvents(reminders: Reminder[], events: Event[]): ReminderWithEvent[] {
  const byId = new Map(events.map((e) => [e.id, e]));
  return reminders
    .map((r) => {
      const ev = byId.get(r.eventId);
      return ev ? { ...r, title: ev.title, startsAt: ev.startsAt } : null;
    })
    .filter((r): r is ReminderWithEvent => r !== null);
}

// ---- Admin ----

export async function fetchProfiles(_sessionId: string): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*');
  if (error) throw new ApiError(error.message);
  return (data ?? []).map(rowToProfile);
}

export async function updateProfileRole(id: string, role: string, _sessionId?: string): Promise<any> {
  const { data, error } = await supabase.from('profiles').update({ role }).eq('id', id).select().single();
  if (error) throw new ApiError(error.message);
  return data;
}

export async function blockProfile(id: string, reason: string, _sessionId?: string): Promise<any> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ blocked: true, block_reason: reason })
    .eq('id', id)
    .select()
    .single();
  if (error) throw new ApiError(error.message);
  return data;
}

export async function unblockProfile(id: string, _sessionId?: string): Promise<any> {
  const { data, error } = await supabase.from('profiles').update({ blocked: false }).eq('id', id).select().single();
  if (error) throw new ApiError(error.message);
  return data;
}

export async function fetchReviewLog(_sessionId: string): Promise<ReviewLog[]> {
  const { data, error } = await supabase
    .from('review_log')
    .select('*, events(title), profiles(display_name)');
  if (error) throw new ApiError(error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id,
    eventId: r.event_id,
    eventTitle: r.events?.title ?? null,
    action: r.action,
    reviewerId: r.reviewer_id,
    note: r.note ?? null,
    createdAt: r.created_at,
  }));
}

// ---- Reviews (queue/detail) ----

export async function fetchReviewContacts(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from('submissions_private')
    .select('event_id, submitter_contact');
  if (error) throw new ApiError(error.message);
  const map: Record<string, string> = {};
  (data ?? []).forEach((r: any) => {
    map[r.event_id] = r.submitter_contact ?? '';
  });
  return map;
}

export async function fetchReviewQueue(_sessionId?: string, includeRejected = false): Promise<Event[]> {
  let query = supabase.from('events').select('*').in('status', includeRejected ? ['pending', 'rejected'] : ['pending']);
  const { data, error } = await query.order('created_at', { ascending: true });
  if (error) throw new ApiError(error.message);
  return (data ?? []).map(rowToEvent);
}

export async function fetchReviewDetail(eventId: string): Promise<ReviewDetail> {
  const { data: event, error: eventError } = await supabase.from('events').select('*').eq('id', eventId).maybeSingle();
  if (eventError) throw new ApiError(eventError.message);
  const { data: priv, error: privError } = await supabase
    .from('submissions_private')
    .select('submitter_contact, consent_given')
    .eq('event_id', eventId)
    .maybeSingle();
  if (privError) throw new ApiError(privError.message);
  const { data: logs, error: logError } = await supabase
    .from('review_log')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false });
  if (logError) throw new ApiError(logError.message);
  return {
    event: event ? rowToEvent(event) : ({} as Event),
    private: priv ? { submitterContact: priv.submitter_contact, consentGiven: priv.consent_given, createdAt: new Date().toISOString() } : null,
    log: (logs ?? []).map((l: any) => ({
      id: l.id,
      eventId: l.event_id,
      action: l.action,
      reviewerId: l.reviewer_id,
      note: l.note ?? null,
      createdAt: l.created_at,
    })),
  };
}

export async function fetchReports(_sessionId?: string): Promise<ReportItem[]> {
  const { data, error } = await supabase
    .from('reports')
    .select('*, events(title)');
  if (error) throw new ApiError(error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id,
    eventId: r.event_id,
    eventTitle: r.events?.title ?? null,
    reason: r.reason,
    note: r.note ?? null,
    status: r.status,
    createdAt: r.created_at,
  }));
}
