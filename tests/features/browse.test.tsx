import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../src/app/providers';
import { Browse } from '../../src/features/browse/Browse';

const router = createMemoryRouter([{ path: '/', element: <Browse /> }], { initialEntries: ['/'] });

function renderBrowse() {
  return render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}

describe('Browse', () => {
  it('renders the results count and event cards', () => {
    renderBrowse();
    expect(screen.getByRole('heading', { name: 'Upcoming Events' })).toBeDefined();
    expect(screen.getByText(/\d+ results/)).toBeDefined();
    const cards = screen.getAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(12);
  });

  it('toggling save changes the button to Saved', () => {
    renderBrowse();
    const cards = screen.getAllByRole('article');
    const saveBtn = cards[0].querySelector('button')!;
    expect(saveBtn.textContent).toBe('Save');
    fireEvent.click(saveBtn);
    expect(screen.getByText('Saved')).toBeDefined();
    fireEvent.click(saveBtn);
    expect(screen.queryByText('Saved')).toBeNull();
  });
});
