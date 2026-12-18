import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from '../../src/app/auth';
import { Browse } from '../../src/features/browse/Browse';
import type { Event } from '../../src/types/index';

const ev = (id: string, title: string, city: string | null, format: Event['format'], days: number): Event => ({
  id,
  title,
  category: 'meetup',
  format,
  city,
  venueOrUrl: 'https://example.com/live',
  startsAt: new Date(Date.now() + days * 86400000).toISOString(),
  endsAt: null,
  timeZone: 'Asia/Karachi',
  description: 'desc',
  registrationUrl: null,
  isPaid: false,
  organizerId: 'org-1',
  organizerName: 'Test Org',
  status: 'approved',
  source: 'seed',
  featured: false,
  rejectionReason: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const EVENTS = [
  ev('a', 'Lahore React Meetup', 'Lahore', 'in_person', 2),
  ev('b', 'Online Design Talk', null, 'online', 4),
];

function renderBrowse(entry = '/') {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route path="/" element={<Browse />} />
        </Routes>
      </MemoryRouter>
    </AppProvider>
  );
}

describe('Browse', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ events: EVENTS }), { status: 200 }))
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('shows the heading, results pill and event cards', async () => {
    renderBrowse();
    expect(screen.getByRole('heading', { name: 'Upcoming' })).toBeDefined();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(screen.getByTestId('results-count').textContent).toContain('2');
    expect(screen.getByText('Lahore React Meetup')).toBeDefined();
  });

  it('reads filters from the URL and shows removable chips', async () => {
    renderBrowse('/?city=Online');
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
    expect(screen.getByText('Online Design Talk')).toBeDefined();
    expect(screen.queryByText('Lahore React Meetup')).toBeNull();
    expect(screen.getByText('City: Online')).toBeDefined();
  });

  it('shows an empty state when nothing matches', async () => {
    renderBrowse('/?q=nothing-matches-this');
    await waitFor(() => expect(screen.getByText('No events match these filters')).toBeDefined());
  });
});
