const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const SESSION_KEY = 'raunaq:session';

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

function handleResponse(res: Response) {
  if (!res.ok) {
    return res.json().catch(() => ({ error: 'Request failed' })).then((body) => {
      throw new ApiError(body.error || `Request failed with status ${res.status}`, res.status);
    });
  }
  return res.json();
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });  return handleResponse(res) as Promise<T>;
}

async function requestWithSession<T>(path: string, sessionId: string | null, options: RequestInit = {}): Promise<T> {
  if (!sessionId) {
    throw new ApiError('Not authenticated');
  }
  return request<T>(path, { ...options, headers: { 'x-session-id': sessionId } });
}

// Session management
export function getSessionId(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

export function setSessionId(sessionId: string | null) {
  if (sessionId) {
    localStorage.setItem(SESSION_KEY, sessionId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export async function signOut() {
  const sessionId = getSessionId();
  if (sessionId) {
    try {
      await fetch(`${API_BASE}/api/auth/signout`, {
        method: 'POST',
        headers: { 'x-session-id': sessionId },
      });
    } catch {
      // Ignore network errors on sign-out
    }
  }
  setSessionId(null);
}

// Auth API
export async function sendSignInCode(email: string) {
  return request<{ success: boolean; message: string }>('/api/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function verifySignInCode(email: string, code: string) {
  return request<{ success: boolean; sessionId?: string; user?: any }>('/api/auth/verify', {
    method: 'POST',
    body: JSON.stringify({ email, code }),
  });
}

export async function fetchCurrentUser() {
  const sessionId = getSessionId();
  if (!sessionId) {
    throw new ApiError('Not authenticated');
  }
  return requestWithSession<{ user: any }>('/api/auth/me', sessionId);
}

// Events API
export async function fetchEvents(sessionId: string | null) {
  if (!sessionId) {
    throw new ApiError('Not authenticated');
  }
  const data = await requestWithSession<{ events: any[] }>('/api/events', sessionId);
  return data.events;
}

export async function submitEvent(data: any, sessionId: string) {
  return requestWithSession<{ event: any }>('/api/events', sessionId, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateEventStatus(eventId: string, status: string, rejectionReason?: string, sessionId?: string) {
  if (!sessionId) {
    throw new ApiError('Not authenticated');
  }
  return requestWithSession<any>(`/api/events/${eventId}`, sessionId, {
    method: 'PATCH',
    body: JSON.stringify({ status, rejectionReason }),
  });
}

// Saved events API
export async function fetchSavedEvents(sessionId: string | null) {
  if (!sessionId) {
    throw new ApiError('Not authenticated');
  }
  return requestWithSession<{ savedEventIds: string[] }>('/api/saved', sessionId);
}

export async function toggleSavedEvent(eventId: string, sessionId: string) {
  return requestWithSession<any>('/api/saved', sessionId, {
    method: 'POST',
    body: JSON.stringify({ eventId }),
  });
}

export async function unsaveEvent(eventId: string, sessionId: string) {
  return requestWithSession<any>(`/api/saved/${eventId}`, sessionId, { method: 'DELETE' });
}

// Reminders API
export async function fetchReminders(sessionId: string | null) {
  if (!sessionId) {
    throw new ApiError('Not authenticated');
  }
  return requestWithSession<{ reminders: any[] }>('/api/reminders', sessionId);
}

export async function addReminder(eventId: string, offset: string, sessionId: string) {
  return requestWithSession<any>('/api/reminders', sessionId, {
    method: 'POST',
    body: JSON.stringify({ eventId, offset }),
  });
}

export async function removeReminder(eventId: string, offset: string, sessionId: string) {
  return requestWithSession<any>(`/api/reminders`, sessionId, {
    method: 'DELETE',
    body: JSON.stringify({ eventId, offset }),
  });
}

// Admin API
export async function fetchProfiles(sessionId: string) {
  return requestWithSession<{ profiles: any[] }>('/api/admin/profiles', sessionId);
}

export async function updateProfileRole(id: string, role: string, sessionId: string) {
  return requestWithSession<any>(`/api/admin/profiles/${id}`, sessionId, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

export async function blockProfile(id: string, reason: string, sessionId: string) {
  return requestWithSession<any>(`/api/admin/profiles/${id}`, sessionId, {
    method: 'PATCH',
    body: JSON.stringify({ blocked: true, blockReason: reason }),
  });
}

export async function unblockProfile(id: string, sessionId: string) {
  return requestWithSession<any>(`/api/admin/profiles/${id}`, sessionId, {
    method: 'PATCH',
    body: JSON.stringify({ blocked: false }),
  });
}

export async function fetchReviewLog(sessionId: string) {
  return requestWithSession<{ log: any[] }>('/api/admin/review-log', sessionId);
}
