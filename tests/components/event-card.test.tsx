import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { EventCard } from '../../src/components/EventCard';
import type { Event } from '../../src/types/index';

const base: Event = {
  id: 'evt-1',
  title: 'Lahore React Workshop',
  category: 'workshop',
  format: 'in_person',
  city: 'Lahore',
  venueOrUrl: 'Tech Hub',
  startsAt: '2099-05-20T10:00:00+05:00',
  endsAt: null,
  timeZone: 'Asia/Karachi',
  description: 'A workshop',
  registrationUrl: null,
  isPaid: false,
  organizerId: 'org-1',
  organizerName: 'Lahore Tech Community',
  status: 'approved',
  source: 'seed',
  featured: false,
  rejectionReason: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

function renderCard(event: Event, saved = false, onToggleSave = vi.fn()) {
  render(
    <MemoryRouter>
      <EventCard event={event} saved={saved} onToggleSave={onToggleSave} />
    </MemoryRouter>
  );
  return onToggleSave;
}

describe('EventCard', () => {
  it('shows the date, title, organizer and city as pills', () => {
    renderCard(base);
    expect(screen.getByRole('heading', { name: 'Lahore React Workshop' })).toBeDefined();
    expect(screen.getByText('20')).toBeDefined();
    expect(screen.getByText('Lahore Tech Community')).toBeDefined();
    expect(screen.getByText('Lahore')).toBeDefined();
    expect(screen.getByText('in person')).toBeDefined();
  });

  it('toggles between Save and Saved', () => {
    const onToggle = renderCard(base, false);
    const btn = screen.getByRole('button', { name: 'Save Lahore React Workshop' });
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toContain('Save');
    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);
    cleanup();

    renderCard(base, true);
    const savedBtn = screen.getByRole('button', { name: 'Remove Lahore React Workshop from saved' });
    expect(savedBtn.getAttribute('aria-pressed')).toBe('true');
    expect(savedBtn.textContent).toContain('Saved');
  });

  it('shows an Ended badge and disables saving for past events', () => {
    renderCard({ ...base, startsAt: '2020-01-01T10:00:00Z' });
    expect(screen.getByText('Ended')).toBeDefined();
    const btn = screen.getByRole('button', { name: 'Save Lahore React Workshop' });
    expect((btn as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows a Pending badge for unreviewed submissions', () => {
    renderCard({ ...base, status: 'pending' });
    expect(screen.getByText('Pending')).toBeDefined();
  });
});
