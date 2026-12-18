import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../app/useStore'
import type { EventCategory, EventFormat } from '../../types/index'
import {
  validateForm,
  emptyFormValues,
  type EventFormValues,
} from '../../lib/validation'
import { Button } from '../../components/Button'
import './Submit.css'

const TIME_ZONES = [
  'Asia/Karachi',
  'Asia/Dubai',
  'Asia/Kolkata',
  'UTC',
  'Europe/London',
  'America/New_York',
]

const DRAFT_KEY = 'raunaq:draft'

export function Submit() {
  const { dispatch } = useStore()
  const navigate = useNavigate()
  const [values, setValues] = useState<EventFormValues>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) return { ...emptyFormValues, ...JSON.parse(raw) }
    } catch {
      // ignore
    }
    return emptyFormValues
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [submittedEventId, setSubmittedEventId] = useState<string | null>(null)

  const saveDraft = useCallback(
    (next: EventFormValues) => {
      setValues(next)
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
    },
    []
  )

  const validateField = (name: keyof EventFormValues, value: unknown) => {
    const nextErrors = { ...errors }
    const full = { ...values, [name]: value } as EventFormValues
    const all = validateForm(full)
    nextErrors[name] = all[name] || ''
    setErrors(nextErrors)
  }

  const handleChange = (name: keyof EventFormValues, value: unknown) => {
    const next = { ...values, [name]: value } as EventFormValues
    saveDraft(next)
    if (touched[name]) {
      validateField(name, value)
    }
  }

  const handleBlur = (name: keyof EventFormValues) => {
    setTouched({ ...touched, [name]: true })
    validateField(name, values[name])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // eslint-disable-next-line no-console
    console.error('SUBMIT: handleSubmit called')
    setSubmitting(true)
    setSubmitted(true)
    const all = validateForm(values)
    setErrors(all)
    const hasErrors = Object.keys(all).length > 0
    if (hasErrors) {
      setSubmitting(false)
      return
    }
    const event = {
      id: crypto.randomUUID?.() ?? `evt-${Date.now()}`,
      title: values.title,
      category: values.category as EventCategory,
      format: values.format as EventFormat,
      city: values.city,
      venueOrUrl: values.venueOrUrl,
      startsAt: values.startsAt,
      endsAt: values.endsAt,
      timeZone: values.timeZone,
      description: values.description,
      registrationUrl: values.registrationUrl || null,
      isPaid: false,
      organizerId: values.organizerName,
      status: 'pending' as const,
      source: 'submission' as const,
      featured: false,
      rejectionReason: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    dispatch({ type: 'ADD_EVENT', payload: event })
    setSubmittedEventId(event.id)
    dispatch({
      type: 'SET_PRIVATE_CONTACT',
      payload: { eventId: event.id, contact: values.contact },
    })
    try {
      localStorage.removeItem(DRAFT_KEY)
    } catch {
      // ignore
    }
    setSubmitting(false)
    setConfirmed(true)
  }

  if (confirmed) {
    return (
      <div className="submit" style={{ padding: 'var(--space-4)' }} data-testid="confirmation">
        <h1>Event submitted</h1>
        <p>
          Thanks! Your event <strong>{values.title}</strong> has been submitted
          and will appear publicly after review.
        </p>
        <p className="submit__private">
          Your contact details were kept private and are not shown publicly.
        </p>
        <div className="submit__actions">
          <Button variant="outline" onClick={() => navigate('/')}>
            Back to browse
          </Button>
          {submittedEventId ? (
            <Button onClick={() => navigate(`/events/${submittedEventId}`)}>
              View event
            </Button>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="submit" style={{ padding: 'var(--space-4)' }}>
      <h1>Submit an Event</h1>
      <p>
        Submit a tech or design event in Pakistan. It will appear publicly once
        reviewed by an admin.
      </p>
      <form onSubmit={handleSubmit} className="submit__form" role="form">
        <div className="submit__field">
          <label htmlFor="title">Event title <span className="required">*</span></label>
          <input
            id="title"
            name="title"
            type="text"
            value={values.title}
            onChange={(e) => handleChange('title', e.target.value)}
            onBlur={() => handleBlur('title')}
            placeholder="e.g. Lahore UI/UX Workshop"
            className={errors.title ? 'submit__input--error' : ''}
          />
          {(touched.title || submitted) && errors.title ? (
            <span className="submit__error">{errors.title}</span>
          ) : null}
        </div>

        <div className="submit__field">
          <label htmlFor="category">Category <span className="required">*</span></label>
          <select
            id="category"
            name="category"
            value={values.category}
            onChange={(e) => handleChange('category', e.target.value)}
            onBlur={() => handleBlur('category')}
            className={errors.category ? 'submit__input--error' : ''}
          >
            <option value="">Select a category</option>
            {['hackathon', 'competition', 'meetup', 'design', 'tech_talk', 'workshop'].map(
              (c) => (
                <option key={c} value={c}>
                  {c.replace(/_/g, ' ')}
                </option>
              )
            )}
          </select>
          {(touched.category || submitted) && errors.category ? (
            <span className="submit__error">{errors.category}</span>
          ) : null}
        </div>

        <div className="submit__field">
          <label htmlFor="format">Format <span className="required">*</span></label>
          <select
            id="format"
            name="format"
            value={values.format}
            onChange={(e) => handleChange('format', e.target.value)}
            onBlur={() => handleBlur('format')}
            className={errors.format ? 'submit__input--error' : ''}
          >
            <option value="">Select a format</option>
            {['online', 'in_person', 'hybrid'].map((f) => (
              <option key={f} value={f}>
                {f.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
          {(touched.format || submitted) && errors.format ? (
            <span className="submit__error">{errors.format}</span>
          ) : null}
        </div>

        <div className="submit__field">
          <label htmlFor="city">City</label>
          <input
            id="city"
            name="city"
            type="text"
            value={values.city ?? ''}
            onChange={(e) => handleChange('city', e.target.value || null)}
            onBlur={() => handleBlur('city')}
            placeholder="e.g. Lahore"
            className={errors.city ? 'submit__input--error' : ''}
          />
          {(touched.city || submitted) && errors.city ? (
            <span className="submit__error">{errors.city}</span>
          ) : null}
          <span className="submit__hint">
            Required for in-person and hybrid events.
          </span>
        </div>

        <div className="submit__field">
          <label htmlFor="venueOrUrl">Venue or online link <span className="required">*</span></label>
          <input
            id="venueOrUrl"
            name="venueOrUrl"
            type="url"
            value={values.venueOrUrl}
            onChange={(e) => handleChange('venueOrUrl', e.target.value)}
            onBlur={() => handleBlur('venueOrUrl')}
            placeholder="e.g. https://example.com or Tech Hub, Mall Road"
            className={errors.venueOrUrl ? 'submit__input--error' : ''}
          />
          {(touched.venueOrUrl || submitted) && errors.venueOrUrl ? (
            <span className="submit__error">{errors.venueOrUrl}</span>
          ) : null}
        </div>

        <div className="submit__row">
          <div className="submit__field">
            <label htmlFor="startsAt">Start date and time <span className="required">*</span></label>
            <input
              id="startsAt"
              name="startsAt"
              type="datetime-local"
              value={values.startsAt}
              onChange={(e) => handleChange('startsAt', e.target.value)}
              onBlur={() => handleBlur('startsAt')}
              className={errors.startsAt ? 'submit__input--error' : ''}
            />
            {(touched.startsAt || submitted) && errors.startsAt ? (
              <span className="submit__error">{errors.startsAt}</span>
            ) : null}
          </div>
          <div className="submit__field">
            <label htmlFor="endsAt">End date and time (optional)</label>
            <input
              id="endsAt"
              name="endsAt"
              type="datetime-local"
              value={values.endsAt ?? ''}
              onChange={(e) => handleChange('endsAt', e.target.value || null)}
              onBlur={() => handleBlur('endsAt')}
              className={errors.endsAt ? 'submit__input--error' : ''}
            />
            {(touched.endsAt || submitted) && errors.endsAt ? (
              <span className="submit__error">{errors.endsAt}</span>
            ) : null}
          </div>
        </div>

        <div className="submit__field">
          <label htmlFor="timeZone">Time zone</label>
          <select
            id="timeZone"
            name="timeZone"
            value={values.timeZone}
            onChange={(e) => handleChange('timeZone', e.target.value)}
            onBlur={() => handleBlur('timeZone')}
          >
            {TIME_ZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>

        <div className="submit__field">
          <label htmlFor="description">Description <span className="required">*</span></label>
          <textarea
            id="description"
            name="description"
            value={values.description}
            onChange={(e) => handleChange('description', e.target.value)}
            onBlur={() => handleBlur('description')}
            rows={5}
            placeholder="Describe the event..."
            className={errors.description ? 'submit__input--error' : ''}
          />
          {(touched.description || submitted) && errors.description ? (
            <span className="submit__error">{errors.description}</span>
          ) : null}
          <span className="submit__hint">
            40 to 2000 characters.
          </span>
        </div>

        <div className="submit__field">
          <label htmlFor="registrationUrl">Registration link (optional)</label>
          <input
            id="registrationUrl"
            name="registrationUrl"
            type="url"
            value={values.registrationUrl}
            onChange={(e) => handleChange('registrationUrl', e.target.value)}
            onBlur={() => handleBlur('registrationUrl')}
            placeholder="https://example.com/register"
            className={errors.registrationUrl ? 'submit__input--error' : ''}
          />
          {(touched.registrationUrl || submitted) && errors.registrationUrl ? (
            <span className="submit__error">{errors.registrationUrl}</span>
          ) : null}
        </div>

        <div className="submit__field">
          <label htmlFor="organizerName">Organizer name <span className="required">*</span></label>
          <input
            id="organizerName"
            name="organizerName"
            type="text"
            value={values.organizerName}
            onChange={(e) => handleChange('organizerName', e.target.value)}
            onBlur={() => handleBlur('organizerName')}
            placeholder="e.g. GDG Lahore"
            className={errors.organizerName ? 'submit__input--error' : ''}
          />
          {(touched.organizerName || submitted) && errors.organizerName ? (
            <span className="submit__error">{errors.organizerName}</span>
          ) : null}
        </div>

        <div className="submit__field">
          <label htmlFor="contact">Contact email or phone <span className="required">*</span></label>
          <input
            id="contact"
            name="contact"
            type="text"
            value={values.contact}
            onChange={(e) => handleChange('contact', e.target.value)}
            onBlur={() => handleBlur('contact')}
            placeholder="Kept private, never shown publicly"
            className={errors.contact ? 'submit__input--error' : ''}
          />
          {(touched.contact || submitted) && errors.contact ? (
            <span className="submit__error">{errors.contact}</span>
          ) : null}
          <span className="submit__hint">
            Kept private and never shown publicly.
          </span>
        </div>

        <div className="submit__field submit__field--checkbox">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(e) => handleChange('consent', e.target.checked)}
            onBlur={() => handleBlur('consent')}
          />
          <label htmlFor="consent" className="submit__checkbox-label">
            I confirm this event is real and I am allowed to share it.
            <span className="required">*</span>
          </label>
          {(touched.consent || submitted) && errors.consent ? (
            <span className="submit__error">{errors.consent}</span>
          ) : null}
        </div>

        <div className="submit__actions">
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit for review'}
          </Button>
        </div>
      </form>
    </div>
  )
}
