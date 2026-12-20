import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeletonList } from '../components/Skeleton';
import { fetchEvents, fetchSavedEvents, toggleSavedEvent } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { isEventEnded } from '../lib/dates';
import { Button } from '../components/Button';
import { ArrowLeftIcon } from '../components/Icons';
import { Logo } from '../components/Logo';
import type { Event } from '../types';
import './Saved.css';

export function SavedPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedEvents, setSavedEvents] = useState<Event[]>([]);

  const loadSaved = useCallback(async () => {
    setIsLoading(true);
    try {
      const [all, savedIds] = await Promise.all([fetchEvents(null), fetchSavedEvents(null)]);
      setSavedEvents(all.filter((e) => savedIds.includes(e.id)));
      setError(null);
    } catch {
      setError('Failed to load saved events');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) void loadSaved();
  }, [isAuthenticated, loadSaved]);

  const toggleSave = async (eventId: string) => {
    try {
      await toggleSavedEvent(eventId);
      setSavedEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch {
      setError('Failed to update saved events');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="saved-page">
        <header className="saved-header">
          <div className="saved-header__brand">
          <Logo width={140} height={105} />
          </div>
          <Link to="/" className="saved-header__back">
            <ArrowLeftIcon size={14} fill="currentColor" />
            <span className="tracking-wide">Back to events</span>
          </Link>
        </header>
        <main className="saved-main">
          <div className="submit-auth-prompt">
            <h1>Sign in to see your saved events</h1>
            <p>Events you save are tied to your account. Please sign in to continue.</p>
            <Button variant="primary" onClick={() => navigate('/signin')}>
              Sign in
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="saved-page">
      <header className="saved-header">
        <div className="saved-header__brand">
          <Logo width={140} height={105} />
        </div>
        <Link to="/" className="saved-header__back">
          <ArrowLeftIcon size={14} fill="currentColor" />
          <span className="tracking-wide">Back to events</span>
        </Link>
      </header>

      <main className="saved-main">
        <p className="saved-eyebrow">Your collection</p>
        <h1 className="saved-title">Saved Events</h1>
        <p className="saved-subtitle">
          Events you've saved will appear here. Tap the save button on any event card to save it.
        </p>

        {isLoading && (
          <div className="saved-loading">
            <CardSkeletonList count={3} />
          </div>
        )}

        {!isLoading && error && (
          <div className="saved-error">
            <EmptyState
              title="Something went wrong"
              description={error ?? ''}
              actionLabel="Try again"
              onAction={() => {
                setError(null);
                loadSaved();
              }}
            />
          </div>
        )}

        {!isLoading && !error && savedEvents.length === 0 && (
          <div className="saved-empty">
            <EmptyState
              title="No saved events yet"
              description="Save events you're interested in by tapping the save button on any event card."
              actionLabel="Browse events"
              onAction={() => { navigate('/'); }}
            />
          </div>
        )}

        {!isLoading && !error && savedEvents.length > 0 && (
          <div className="saved-grid">
            {savedEvents.map((event) => {
              const ended = isEventEnded(event);
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  saved
                  onToggleSave={() => toggleSave(event.id)}
                  ended={ended}
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default SavedPage;
