import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../src/app/providers';
import { EventDetail } from '../../src/features/event/EventDetail';

const router = createMemoryRouter([{ path: '/events/:id', element: <EventDetail /> }], {
  initialEntries: ['/events/evt-3'],
});

function renderDetail() {
  return render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}

describe('EventDetail', () => {
  it('renders the event title, description, and venue', () => {
    renderDetail();
    expect(screen.getByRole('heading', { name: 'Islamabad React Meetup' })).toBeDefined();
    expect(screen.getByText(/React 19 features/)).toBeDefined();
    expect(screen.getAllByText(/Islamabad/).length).toBeGreaterThan(0);
  });

  it('shows an ended notice for past events', () => {
    const pastRouter = createMemoryRouter([{ path: '/events/:id', element: <EventDetail /> }], {
      initialEntries: ['/events/evt-1'],
    });
    render(
      <StoreProvider>
        <RouterProvider router={pastRouter} />
      </StoreProvider>
    );
    expect(screen.getByText(/This event has ended/)).toBeDefined();
  });

  it('clicking Add to calendar does not crash', () => {
    const spy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:url');
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click');
    renderDetail();
    const icsBtn = Array.from(document.querySelectorAll('button')).find(
      (b) => b.textContent === 'Add to calendar'
    );
    expect(icsBtn).toBeDefined();
    expect(() => fireEvent.click(icsBtn!)).not.toThrow();
    spy.mockRestore();
    clickSpy.mockRestore();
  });
});
