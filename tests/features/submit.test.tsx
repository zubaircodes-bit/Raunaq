import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { StoreProvider } from '../../src/app/providers'
import { Submit } from '../../src/features/submit/Submit'

afterEach(() => cleanup())

const router = createMemoryRouter(
  [{ path: '/submit', element: <Submit /> }],
  { initialEntries: ['/submit'] }
)

function renderSubmit() {
  return render(
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  )
}

describe('Submit', () => {
  it('renders the submission form', () => {
    renderSubmit()
    expect(screen.getByRole('heading', { name: 'Submit an Event' })).toBeDefined()
  })

  it('shows validation errors on empty submit', () => {
    renderSubmit()
    fireEvent.click(screen.getByText(/Submit for review/))
    expect(screen.getByText(/Title is required/)).toBeDefined()
    expect(screen.getByText(/Category is required/)).toBeDefined()
    expect(screen.getByText(/Description is required/)).toBeDefined()
  })

  it('submits a valid event and shows confirmation', async () => {
    renderSubmit()
    const future = '2026-12-25T10:00'
    fireEvent.change(screen.getByLabelText(/Event title/), {
      target: { value: 'Lahore Tech Meetup' },
    })
    fireEvent.change(screen.getByLabelText(/Category/), {
      target: { value: 'meetup' },
    })
    fireEvent.change(screen.getByLabelText(/Format/), {
      target: { value: 'in_person' },
    })
    fireEvent.change(screen.getByLabelText(/City/), {
      target: { value: 'Lahore' },
    })
    fireEvent.change(screen.getByLabelText(/Venue or online link/), {
      target: { value: 'Tech Hub Lahore' },
    })
    fireEvent.change(screen.getByLabelText(/Start date and time/), {
      target: { value: future },
    })
    fireEvent.change(screen.getByLabelText(/Description/), {
      target: { value: 'A community meetup for technologists in Lahore, open to students and developers.' },
    })
    fireEvent.change(screen.getByLabelText(/Organizer name/), {
      target: { value: 'Lahore Tech Community' },
    })
    fireEvent.change(screen.getByLabelText(/Contact email or phone/), {
      target: { value: 'hello@example.com' },
    })
    fireEvent.click(screen.getByRole('checkbox', { name: /I confirm this event is real/ }))
    const form = screen.getByRole('form')
    await act(async () => {
      fireEvent.submit(form)
    })
    await screen.findByTestId('confirmation')
  })
})
