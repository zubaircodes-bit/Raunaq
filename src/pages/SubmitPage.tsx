import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { createStore } from '../data/store';
import { getApprovedEvents } from '../data/seed';
import { useAuth } from '../contexts/AuthContext';
import type { Event, EventFormValues } from '../types';
import {
  validateStep1,
  validateStep2,
  validateStep3,
  emptyFormValues,
} from '../lib/validation';
import { ArrowLeftIcon } from '../components/Icons';
import './Submit.css';

const store = createStore(getApprovedEvents());

const CATEGORIES: Array<{ value: string; label: string }> = [
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'competition', label: 'Competition' },
  { value: 'meetup', label: 'Meetup' },
  { value: 'design', label: 'Design' },
  { value: 'tech_talk', label: 'Tech Talk' },
  { value: 'workshop', label: 'Workshop' },
];

const FORMATS: Array<{ value: string; label: string }> = [
  { value: 'online', label: 'Online' },
  { value: 'in_person', label: 'In Person' },
  { value: 'hybrid', label: 'Hybrid' },
];

export function SubmitPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState<EventFormValues>(emptyFormValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const accountId = user?.id || 'user-1';

  if (!isAuthenticated) {
    return (
      <div className="submit-page">
        <header className="submit-header">
          <div className="submit-header__brand">
            <span className="submit-header__brand-text">Raunaq</span>
            <span className="submit-header__brand-dot">·</span>
            <span className="submit-header__brand-sub">Pakistan</span>
          </div>
          <Link to="/" className="submit-header__back">
            <ArrowLeftIcon size={14} fill="currentColor" />
            <span className="tracking-wide">Back to events</span>
          </Link>
        </header>
        <main className="submit-main">
          <div className="submit-auth-prompt">
            <h1>Sign in to submit events</h1>
            <p>You need an account to submit events. Please sign in to continue.</p>
            <Button variant="primary" onClick={() => navigate('/signin')}>
              Sign in
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const setField = useCallback((name: string, value: string) => {
    setValues((prev: EventFormValues) => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }, [errors]);

  const toggleConsent = useCallback(() => {
    setValues((prev: EventFormValues) => ({ ...prev, consent: !prev.consent }));
    if (errors.consent) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.consent;
        return next;
      });
    }
  }, [errors.consent]);

  const validateAll = useCallback((): Record<string, string> => {
    const allErrors: Record<string, string> = {};
    const e1 = validateStep1(values);
    const e2 = validateStep2(values);
    const e3 = validateStep3(values);
    Object.assign(allErrors, e1, e2, e3);
    return allErrors;
  }, [values]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const allErrors = validateAll();
      if (Object.keys(allErrors).length > 0) {
        setErrors(allErrors);
        return;
      }

      setIsSubmitting(true);
      setSubmitError(null);

      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Add as pending event to store
        const newEvent: Event = {
          id: `evt-${Date.now()}`,
          title: values.title,
          category: values.category as import('../types').EventCategory,
          format: values.format as import('../types').EventFormat,
          city: values.format === 'online' ? null : values.city,
          venueOrUrl: values.venueOrUrl,
          startsAt: values.startsAt,
          endsAt: values.endsAt || null,
          timeZone: values.timeZone,
          description: values.description,
          registrationUrl: values.registrationUrl || null,
          isPaid: false,
          organizerId: accountId,
          organizerName: values.organizerName || user?.displayName || 'Anonymous',
          status: 'pending',
          source: 'submission',
          featured: false,
          rejectionReason: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: accountId,
        };

        store.dispatch({ type: 'ADD_EVENT', payload: newEvent });

        // Store private contact separately
        if (values.contact) {
          store.dispatch({
            type: 'SET_PRIVATE_CONTACT',
            payload: { eventId: newEvent.id, contact: values.contact },
          });
        }

        setSubmitStatus('success');
        setValues(emptyFormValues);
        setErrors({});
      } catch {
        setSubmitStatus('error');
        setSubmitError('Failed to submit event. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validateAll]
  );

  if (submitStatus === 'success') {
    return (
      <div className="submit-page">
        <header className="submit-header">
          <div className="submit-header__brand">
            <span className="submit-header__brand-text">Raunaq</span>
            <span className="submit-header__brand-dot">·</span>
            <span className="submit-header__brand-sub">Pakistan</span>
          </div>
          <Link to="/" className="submit-header__back">
            <ArrowLeftIcon size={14} fill="currentColor" />
            <span className="tracking-wide">Back to events</span>
          </Link>
        </header>

        <main className="submit-main">
          <div className="submit-success">
            <h1 className="submit-success__title">Event submitted!</h1>
            <p className="submit-success__description">
              Your event <strong>"{values.title}"</strong> has been submitted and is pending review.
              It will appear on Raunaq once approved by a reviewer.
            </p>
            <div className="submit-success__actions">
              <Button variant="primary" onClick={() => navigate('/')}>
                Browse events
              </Button>
              <Button variant="outline" onClick={() => navigate('/submit')}>
                Submit another
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="submit-page">
      <header className="submit-header">
        <div className="submit-header__brand">
          <span className="submit-header__brand-text">Raunaq</span>
          <span className="submit-header__brand-dot">·</span>
          <span className="submit-header__brand-sub">Pakistan</span>
        </div>
        <Link to="/" className="submit-header__back">
          <ArrowLeftIcon size={14} fill="currentColor" />
          <span className="tracking-wide">Back to events</span>
        </Link>
      </header>

      <main className="submit-main">
        <h1 className="submit-title">Submit an Event</h1>
        <p className="submit-subtitle">
          Share your event with Pakistan's tech and design community. All submissions are reviewed
          before publication.
        </p>

        <form onSubmit={handleSubmit} className="submit-form">
          <div className="submit-form__section">
            <h2 className="submit-form__section-title">Event Details</h2>

            <div className="submit-form__field">
              <label className="submit-form__label">Event title <span className="submit-form__required">*</span></label>
              <input
                type="text"
                className={`submit-form__input${errors.title ? ' submit-form__input--error' : ''}`}
                value={values.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="e.g. Lahore React Meetup 2026"
              />
              {errors.title && <span className="submit-form__error">{errors.title}</span>}
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">Category <span className="submit-form__required">*</span></label>
              <div className="submit-form__chips">
                {CATEGORIES.map((cat) => {
                  const selected = values.category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      className={`submit-form__chip${selected ? ' submit-form__chip--selected' : ''}`}
                      onClick={() => setField('category', cat.value)}
                      aria-pressed={selected}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
              {errors.category && <span className="submit-form__error">{errors.category}</span>}
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">Format <span className="submit-form__required">*</span></label>
              <div className="submit-form__chips">
                {FORMATS.map((fmt) => {
                  const selected = values.format === fmt.value;
                  return (
                    <button
                      key={fmt.value}
                      type="button"
                      className={`submit-form__chip${selected ? ' submit-form__chip--selected' : ''}`}
                      onClick={() => setField('format', fmt.value)}
                      aria-pressed={selected}
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
              {errors.format && <span className="submit-form__error">{errors.format}</span>}
            </div>
          </div>

          <div className="submit-form__section">
            <h2 className="submit-form__section-title">Where & When</h2>

            <div className="submit-form__field">
              <label className="submit-form__label">City <span className="submit-form__required">*</span></label>
              <input
                type="text"
                className={`submit-form__input${errors.city ? ' submit-form__input--error' : ''}`}
                value={values.city ?? ''}
                onChange={(e) => setField('city', e.target.value)}
                placeholder="e.g. Lahore, Karachi, Islamabad"
              />
              {errors.city && <span className="submit-form__error">{errors.city}</span>}
              <span className="submit-form__hint">
                Required for in-person events. Leave blank for online events.
              </span>
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">Venue or link</label>
              <input
                type="text"
                className={`submit-form__input${errors.venueOrUrl ? ' submit-form__input--error' : ''}`}
                value={values.venueOrUrl}
                onChange={(e) => setField('venueOrUrl', e.target.value)}
                placeholder="e.g. Tech Hub, Lahore or https://zoom.us/j/..."
              />
              {errors.venueOrUrl && <span className="submit-form__error">{errors.venueOrUrl}</span>}
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">Start date & time <span className="submit-form__required">*</span></label>
              <input
                type="datetime-local"
                className={`submit-form__input${errors.startsAt ? ' submit-form__input--error' : ''}`}
                value={values.startsAt}
                onChange={(e) => setField('startsAt', e.target.value)}
              />
              {errors.startsAt && <span className="submit-form__error">{errors.startsAt}</span>}
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">End date & time (optional)</label>
              <input
                type="datetime-local"
                className={`submit-form__input${errors.endsAt ? ' submit-form__input--error' : ''}`}
                value={values.endsAt ?? ''}
                onChange={(e) => setField('endsAt', e.target.value)}
              />
              {errors.endsAt && <span className="submit-form__error">{errors.endsAt}</span>}
            </div>
          </div>

          <div className="submit-form__section">
            <h2 className="submit-form__section-title">Description & Organizer</h2>

            <div className="submit-form__field">
              <label className="submit-form__label">Description <span className="submit-form__required">*</span></label>
              <textarea
                className={`submit-form__textarea${errors.description ? ' submit-form__input--error' : ''}`}
                value={values.description}
                onChange={(e) => setField('description', e.target.value)}
                rows={5}
                placeholder="Tell people about your event..."
              />
              {errors.description && <span className="submit-form__error">{errors.description}</span>}
              <span className="submit-form__hint">40 to 2000 characters</span>
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">Registration link (optional)</label>
              <input
                type="url"
                className={`submit-form__input${errors.registrationUrl ? ' submit-form__input--error' : ''}`}
                value={values.registrationUrl ?? ''}
                onChange={(e) => setField('registrationUrl', e.target.value)}
                placeholder="https://example.com/register"
              />
              {errors.registrationUrl && <span className="submit-form__error">{errors.registrationUrl}</span>}
            </div>

            <div className="submit-form__field">
              <label className="submit-form__label">Organizer name <span className="submit-form__required">*</span></label>
              <input
                type="text"
                className={`submit-form__input${errors.organizerName ? ' submit-form__input--error' : ''}`}
                value={values.organizerName}
                onChange={(e) => setField('organizerName', e.target.value)}
                placeholder="e.g. Lahore Tech Community"
              />
              {errors.organizerName && <span className="submit-form__error">{errors.organizerName}</span>}
            </div>
          </div>

          <div className="submit-form__section">
            <h2 className="submit-form__section-title">Contact & Consent</h2>

            <div className="submit-form__field">
              <label className="submit-form__label">Private contact (email or phone)</label>
              <input
                type="text"
                className={`submit-form__input${errors.contact ? ' submit-form__input--error' : ''}`}
                value={values.contact}
                onChange={(e) => setField('contact', e.target.value)}
                placeholder="We won't share this publicly"
              />
              {errors.contact && <span className="submit-form__error">{errors.contact}</span>}
              <span className="submit-form__hint">
                Private contact details are never shown on the public site. Used only by reviewers.
              </span>
            </div>

            <div className="submit-form__field submit-form__checkbox-field">
              <label className="submit-form__checkbox-label">
                <input
                  type="checkbox"
                  checked={values.consent}
                  onChange={toggleConsent}
                />
                <span className="submit-form__checkbox-text">
                  I confirm this event is real and I am allowed to share it.
                  {errors.consent && <span className="submit-form__error"> {errors.consent}</span>}
                </span>
              </label>
            </div>
          </div>

          {submitError && (
            <div className="submit-form__error-banner">{submitError}</div>
          )}

          <div className="submit-form__actions">
            <Button type="submit" variant="primary" disabled={isSubmitting} className="submit-form__submit-btn">
              {isSubmitting ? 'Submitting...' : 'Submit Event'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default SubmitPage;
