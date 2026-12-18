// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const PORT = 8791;
const BASE = `http://127.0.0.1:${PORT}`;
const dir = mkdtempSync(path.join(tmpdir(), 'raunaq-api-'));
const dbPath = path.join(dir, 'test.db');
let child: ChildProcess;
let db: { close: () => void };

async function api(pathname: string, options: { method?: string; token?: string; body?: unknown } = {}) {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}${pathname}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data: data as Record<string, any> };
}

async function signIn(email: string): Promise<string> {
  const req = await api('/api/auth/request-code', { method: 'POST', body: { email } });
  expect(req.status).toBe(200);
  const code = req.data.devCode as string;
  const verify = await api('/api/auth/verify', { method: 'POST', body: { email, code } });
  expect(verify.status).toBe(200);
  return verify.data.token as string;
}

beforeAll(async () => {
  const dbMod = await import('../../backend/db.mjs');
  const seedMod = await import('../../backend/seed.mjs');
  db = dbMod.openDb(dbPath);
  seedMod.seedDb(db, { force: true });
  db.close();

  child = spawn(process.execPath, ['backend/server.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(PORT), RAUNAQ_DB_PATH: dbPath },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('API server did not start')), 10000);
    child.stdout?.on('data', (chunk: Buffer) => {
      if (chunk.toString().includes('listening')) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.on('exit', (code) => reject(new Error(`API server exited with ${code}`)));
  });
}, 30000);

afterAll(() => {
  child?.kill();
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors on Windows
  }
});

describe('Raunaq API security rules', () => {
  it('public events exclude pending and rejected submissions', async () => {
    const res = await api('/api/events');
    expect(res.status).toBe(200);
    const titles = (res.data.events as { title: string; status: string }[]).map((e) => e.title);
    expect(res.data.events.every((e: { status: string }) => e.status === 'approved')).toBe(true);
    expect(titles).not.toContain('Peshawar Robotics Hackathon');
    expect(titles).not.toContain('Karachi Crypto Meetup');
    expect(titles.length).toBeGreaterThanOrEqual(20);
  });

  it('private submitter contact is never in public responses', async () => {
    const res = await api('/api/events');
    const raw = JSON.stringify(res.data);
    expect(raw).not.toContain('robotics.team@example.com');
    expect(raw).not.toContain('submitterContact');
    expect(raw).not.toContain('organizer@');
  });

  it('anonymous users cannot read a pending event or private contact', async () => {
    expect((await api('/api/events/evt-025')).status).toBe(404);
    expect((await api('/api/review/events/evt-025')).status).toBe(401);
    expect((await api('/api/review/queue')).status).toBe(401);
  });

  it('anonymous users cannot save events or submit', async () => {
    expect((await api('/api/saved/evt-001', { method: 'POST' })).status).toBe(401);
    expect((await api('/api/events', { method: 'POST', body: {} })).status).toBe(401);
  });

  it('email code sign-in works and rejects a wrong code', async () => {
    const email = 'student@example.com';
    const req = await api('/api/auth/request-code', { method: 'POST', body: { email } });
    expect(req.data.devCode).toMatch(/^\d{6}$/);
    const bad = await api('/api/auth/verify', {
      method: 'POST',
      body: { email, code: '000000' === req.data.devCode ? '111111' : '000000' },
    });
    expect(bad.status).toBe(401);
    const token = await signIn(email);
    const me = await api('/api/me', { token });
    expect(me.data.user.role).toBe('user');
    expect(me.data.user.maskedEmail).not.toBe(email);
  });

  it('users can read and change only their own saved events', async () => {
    const tokenA = await signIn('user-a@example.com');
    const tokenB = await signIn('user-b@example.com');
    expect((await api('/api/saved/evt-001', { method: 'POST', token: tokenA })).status).toBe(200);
    const listA = await api('/api/saved', { token: tokenA });
    expect(listA.data.eventIds).toContain('evt-001');
    const listB = await api('/api/saved', { token: tokenB });
    expect(listB.data.eventIds).not.toContain('evt-001');
  });

  it('only reviewers can change event status', async () => {
    const userToken = await signIn('plain-user@example.com');
    const userAttempt = await api('/api/review/events/evt-026/approve', {
      method: 'POST',
      token: userToken,
    });
    expect(userAttempt.status).toBe(403);

    const reviewerToken = await signIn('reviewer@raunaq.example.com');
    const queue = await api('/api/review/queue?tab=pending', { token: reviewerToken });
    expect(queue.data.events.some((e: { id: string }) => e.id === 'evt-026')).toBe(true);

    const detail = await api('/api/review/events/evt-026', { token: reviewerToken });
    expect(detail.data.private.submitterContact).toBe('critique@example.com');

    const approved = await api('/api/review/events/evt-026/approve', {
      method: 'POST',
      token: reviewerToken,
    });
    expect(approved.status).toBe(200);
    expect(approved.data.event.status).toBe('approved');

    const publicEvents = await api('/api/events');
    expect(
      publicEvents.data.events.some((e: { id: string }) => e.id === 'evt-026')
    ).toBe(true);

    const log = await api('/api/review/log', { token: reviewerToken });
    expect(log.data.log.some((l: { action: string }) => l.action === 'approved')).toBe(true);
  });

  it('a submitted event stays hidden until a reviewer approves it', async () => {
    const token = await signIn('submitter@example.com');
    const invalid = await api('/api/events', { method: 'POST', token, body: { title: 'x' } });
    expect(invalid.status).toBe(400);
    expect(invalid.data.errors.title).toBeDefined();

    const startsAt = new Date(Date.now() + 5 * 86400000).toISOString();
    const payload = {
      title: 'Test Submission Night',
      category: 'meetup',
      format: 'online',
      city: null,
      venueOrUrl: 'https://example.com/live',
      startsAt,
      endsAt: null,
      timeZone: 'Asia/Karachi',
      description: 'A test submission created by the automated backend test suite for review.',
      registrationUrl: null,
      organizerName: 'Test Organizer',
      contact: 'secret-contact@example.com',
      consent: true,
    };
    const created = await api('/api/events', { method: 'POST', token, body: payload });
    expect(created.status).toBe(201);
    expect(created.data.event.status).toBe('pending');
    const newId = created.data.event.id as string;

    const publicList = await api('/api/events');
    expect(publicList.data.events.some((e: { id: string }) => e.id === newId)).toBe(false);

    // The submitter can see their own pending event; another user cannot.
    expect((await api(`/api/events/${newId}`, { token })).status).toBe(200);
    const otherToken = await signIn('other@example.com');
    expect((await api(`/api/events/${newId}`, { token: otherToken })).status).toBe(404);

    const reviewerToken = await signIn('reviewer@raunaq.example.com');
    const rejected = await api(`/api/review/events/${newId}/reject`, {
      method: 'POST',
      token: reviewerToken,
      body: { reason: 'not a real reason' },
    });
    expect(rejected.status).toBe(400);
    const okReject = await api(`/api/review/events/${newId}/reject`, {
      method: 'POST',
      token: reviewerToken,
      body: { reason: 'Duplicate event', note: 'Test rejection' },
    });
    expect(okReject.data.event.status).toBe('rejected');
    expect(okReject.data.event.rejectionReason).toBe('Duplicate event');

    const restored = await api(`/api/review/events/${newId}/restore`, {
      method: 'POST',
      token: reviewerToken,
    });
    expect(restored.data.event.status).toBe('pending');
  });

  it('limits a user to five submissions per day', async () => {
    const token = await signIn('busy@example.com');
    const startsAt = new Date(Date.now() + 6 * 86400000).toISOString();
    const payload = {
      title: 'Daily Limit Event',
      category: 'meetup',
      format: 'online',
      city: null,
      venueOrUrl: 'https://example.com/live',
      startsAt,
      endsAt: null,
      timeZone: 'Asia/Karachi',
      description: 'A payload used to check the per-day submission rate limit in the API tests.',
      registrationUrl: null,
      organizerName: 'Limit Tester',
      contact: 'limit@example.com',
      consent: true,
    };
    for (let i = 0; i < 5; i += 1) {
      const res = await api('/api/events', {
        method: 'POST',
        token,
        body: { ...payload, title: `${payload.title} ${i + 1}` },
      });
      expect(res.status).toBe(201);
    }
    const sixth = await api('/api/events', {
      method: 'POST',
      token,
      body: { ...payload, title: 'Daily Limit Event 6' },
    });
    expect(sixth.status).toBe(429);
  });
});
