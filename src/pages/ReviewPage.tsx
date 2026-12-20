import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchReviewQueue,
  fetchReviewContacts,
  fetchReviewLog,
  updateEventStatus,
  addReviewLog,
} from '../lib/api';
import {
  getReviewQueueItems,
  getReviewerActions,
  validateReviewAction,
} from '../features/review/logic';
import { useAuth } from '../contexts/AuthContext';
import type { Event, ReviewAction, ReviewLogEntry } from '../types';
import { ArrowLeftIcon } from '../components/Icons';
import './Review.css';

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

export function ReviewPage() {
  const { user, isAuthenticated } = useAuth();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [reviewAction, setReviewAction] = useState<ReviewAction | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [editNote, setEditNote] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [contactVisible, setContactVisible] = useState<Record<string, boolean>>({});
  const [queueEvents, setQueueEvents] = useState<Event[]>([]);
  const [contacts, setContacts] = useState<Record<string, string>>({});
  const [reviewLog, setReviewLog] = useState<ReviewLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const isReviewer = isAuthenticated && (user?.role === 'reviewer' || user?.role === 'admin');
  const reviewerDisplayName = user?.displayName || 'Reviewer';
  const reviewerId = user?.id || '';

  const loadData = useCallback(async () => {
    if (!isReviewer) return;
    setIsLoading(true);
    try {
      const [events, contactMap, logs] = await Promise.all([
        fetchReviewQueue(undefined, true),
        fetchReviewContacts(),
        fetchReviewLog(user?.id ?? ''),
      ]);
      setQueueEvents(events);
      setContacts(contactMap);
      setReviewLog(
        logs.map((l) => ({
          id: l.id,
          eventId: l.eventId ?? '',
          action: (l.action as ReviewLogEntry['action']) ?? 'edited',
          reviewer: l.reviewerId ?? '',
          at: l.createdAt ?? '',
          note: l.note ?? null,
        }))
      );
      setMessage(null);
    } catch {
      setMessage({ type: 'error', text: 'Failed to load review queue' });
    } finally {
      setIsLoading(false);
    }
  }, [isReviewer, user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!isReviewer) {
    return (
      <div className="review-page">
        <div className="review-passcode">
          <div className="review-passcode__card">
            <h1 className="review-passcode__title">Reviewer Access Required</h1>
            <p className="review-passcode__subtitle">
              Only reviewers and admins can access the moderation queue. Please sign in with a reviewer or admin account.
            </p>
            <div className="review-passcode__actions">
              <Link to="/" className="review-passcode__back">
                <ArrowLeftIcon size={14} fill="currentColor" />
                <span className="tracking-wide">Back to events</span>
              </Link>
              <Link to="/signin" className="review-passcode__submit">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getEventById = (id: string): Event | undefined =>
    queueEvents.find((e) => e.id === id);

  const handleAction = useCallback(
    async (eventId: string, action: ReviewAction) => {
      const event = getEventById(eventId);
      if (!event) return;

      const error = action !== 'restore'
        ? validateReviewAction(event, action, action === 'reject' ? rejectionReason : undefined)
        : null;
      if (error) {
        setMessage({ type: 'error', text: error });
        return;
      }

      const nextStatus = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'pending';
      const logAction = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : action === 'edit' ? 'edited' : 'restored';
      const note = action === 'reject' ? rejectionReason : action === 'edit' ? editNote : null;

      try {
        await updateEventStatus(eventId, nextStatus, action === 'reject' ? rejectionReason : undefined);
        await addReviewLog(eventId, logAction, note);
        await loadData();
        setMessage({
          type: 'success',
          text: `Event "${event.title}" ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'restored'}`,
        });
      } catch {
        setMessage({ type: 'error', text: 'Failed to update event. Please try again.' });
      }

      setSelectedEventId(null);
      setReviewAction(null);
      setRejectionReason('');
      setEditNote('');
    },
    [rejectionReason, editNote, reviewerId, loadData]  );

  const queueItems = getReviewQueueItems(queueEvents, true, contacts);
  const log = reviewLog;

  const toggleContactVisibility = (eventId: string) => {
    setContactVisible((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  return (
    <div className="review-page">
      <header className="review-header">
        <div className="review-header__inner">
          <Link to="/" className="review-header__back">
            <ArrowLeftIcon size={14} fill="currentColor" />
            <span className="tracking-wide">Back to events</span>
          </Link>
          <h1 className="review-header__title">Review Queue</h1>
          <span className="review-header__reviewer">
            {reviewerDisplayName}
          </span>
        </div>
      </header>

      <main className="review-main">
        {message && (
          <div className={`review-message review-message--${message.type}`}>{message.text}</div>
        )}

        <section className="review-section">
          <h2 className="review-section__title">Pending &amp; Recent Submissions</h2>
          <div className="review-queue">
            {queueItems.length === 0 ? (
              <div className="review-empty">
                <p>No events pending review.</p>
              </div>
            ) : (
              queueItems.map((item) => {
                const event = getEventById(item.id);
                const actions = event
                  ? getReviewerActions(event, 'reviewer' as const)
                  : [];
                const privateContact = contacts[item.id];
                const contactShown = contactVisible[item.id];
                return (
                  <article key={item.id} className="review-card">
                    <div className="review-card__header">
                      <h3 className="review-card__title">{item.title}</h3>
                      <span
                        className={`review-card__status review-card__status--${item.status}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </div>
                    <div className="review-card__meta">
                      <span className="review-card__meta-item">
                        {item.category} · {item.format}
                      </span>
                      {item.city && (
                        <span className="review-card__meta-item">{item.city}</span>
                      )}
                      <span className="review-card__meta-item">
                        {event?.organizerName || item.organizerId || 'Anonymous'}
                      </span>
                      <span className="review-card__meta-item">
                        {new Date(item.submittedAt).toLocaleDateString()}
                      </span>
                      <span className="review-card__meta-item">
                        {privateContact && contactShown ? (
                          <span className="review-card__contact">
                            {privateContact}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="review-card__contact-btn"
                            onClick={() => toggleContactVisibility(item.id)}
                          >
                            {contactShown ? 'Hide contact' : 'Private contact'}
                          </button>
                        )}
                      </span>
                    </div>
                    <div className="review-card__actions">
                      {actions.map((action) => {
                        const isDanger = action.action === 'reject';
                        return (
                          <button
                            key={action.action}
                            type="button"
                            className={`review-card__btn review-card__btn--${action.action}${isDanger ? ' review-card__btn--danger' : ''}`}
                            onClick={() => {
                              setSelectedEventId(item.id);
                              setReviewAction(action.action as ReviewAction);
                            }}
                          >
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <section className="review-section">
          <h2 className="review-section__title">Review Log</h2>
          <div className="review-log">
            {!isLoading && log.length === 0 ? (
              <div className="review-log__empty">No review actions yet.</div>
            ) : (
              log.map((entry: ReviewLogEntry) => (
                <div key={entry.id} className="review-log-entry">
                  <span className="review-log-entry__at">{new Date(entry.at).toLocaleString()}</span>
                  <span className="review-log-entry__reviewer">{entry.reviewer}</span>
                  <span className={`review-log-entry__action review-log-entry__action--${entry.action}`}>
                    {entry.action}
                  </span>
                  <span className="review-log-entry__event">#{entry.eventId}</span>
                  {entry.note && (
                    <span className="review-log-entry__note">{entry.note}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {selectedEventId && reviewAction && (
        <div className="review-modal-overlay" onClick={() => setSelectedEventId(null)}>
          <div className="review-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="review-modal__title">
              {reviewAction === 'approve' ? 'Approve Event' : reviewAction === 'reject' ? 'Reject Event' : 'Edit Event'}
            </h2>
            <p className="review-modal__event-title">
              <strong>{getEventById(selectedEventId)?.title}</strong>
            </p>
            {reviewAction === 'reject' && (
              <div className="review-modal__field">
                <label className="review-modal__label">Rejection reason <span className="review-modal__required">*</span></label>
                <textarea
                  dir="auto"
                  className="review-modal__textarea"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                  placeholder="Why is this event being rejected?"
                />
              </div>
            )}
            {reviewAction === 'edit' && (
              <div className="review-modal__field">
                <label className="review-modal__label">Edit note</label>
                <textarea
                  dir="auto"
                  className="review-modal__textarea"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  rows={3}
                  placeholder="What changes are needed?"
                />
              </div>
            )}
            <div className="review-modal__actions">
              <button
                type="button"
                className="review-modal__btn review-modal__btn--cancel"
                onClick={() => {
                  setSelectedEventId(null);
                  setReviewAction(null);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`review-modal__btn review-modal__btn--confirm${reviewAction === 'reject' ? ' review-modal__btn--danger' : ''}`}
                onClick={() => handleAction(selectedEventId!, reviewAction)}
                disabled={reviewAction === 'reject' && !rejectionReason}
              >
                {reviewAction === 'approve' ? 'Approve' : reviewAction === 'reject' ? 'Reject' : 'Restore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReviewPage;
