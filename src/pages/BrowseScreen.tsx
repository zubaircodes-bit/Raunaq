import { useState, useCallback, useEffect } from 'react';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeletonList } from '../components/Skeleton';
import { createStore } from '../data/store';
import { getApprovedEvents } from '../data/seed';
import { filterEvents, sortEventsByStartDate, isEventEnded } from '../lib/dates';
import type { EventCategory, EventFormat } from '../types';
import './Browse.css';

const store = createStore(getApprovedEvents());

const DEFAULT_FILTERS = {
  search: '',
  cities: [] as string[],
  categories: [] as EventCategory[],
  formats: [] as EventFormat[],
  dateRange: 'all' as const,
  customStartDate: null as string | null,
  customEndDate: null as string | null,
  price: 'any' as const,
  showEnded: false,
};

export function BrowseScreen() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showEnded, setShowEnded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allEvents = getApprovedEvents();
  const savedIds = store.state.user.savedEventIds;

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const setSearch = useCallback((value: string) => {
    setFilters((prev) => ({ ...prev, search: value }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setShowEnded(false);
  }, []);

  const isSaved = (eventId: string) => savedIds.includes(eventId);

  const toggleSave = (eventId: string) => {
    if (isSaved(eventId)) {
      store.dispatch({ type: 'UNSAVE_EVENT', payload: eventId });
    } else {
      store.dispatch({ type: 'SAVE_EVENT', payload: eventId });
    }
  };

  const includePast = filters.showEnded || showEnded;
  const filtered = filterEvents(allEvents, {
    ...filters,
    showEnded: includePast,
    status: 'approved',
  });
  const sorted = sortEventsByStartDate(filtered);
  const resultsCount = sorted.length;

  const activeFilterCount =
    filters.cities.length +
    filters.categories.length +
    filters.formats.length +
    (filters.dateRange !== 'all' ? 1 : 0) +
    (filters.price !== 'any' ? 1 : 0) +
    (filters.showEnded ? 1 : 0) +
    (showEnded ? 1 : 0);

  return (
    <div className="browse-screen">
      <header className="browse-header">
        <div className="browse-header__brand">
          <span className="browse-header__brand-text">Raunaq</span>
          <span className="browse-header__brand-dot">·</span>
          <span className="browse-header__brand-sub">Pakistan</span>
        </div>
        <div className="browse-header__title">Upcoming Events</div>
      </header>

      <div className="browse-toolbar">
        <div className="browse-toolbar__results">
          {resultsCount} {resultsCount === 1 ? 'RESULT' : 'RESULTS'}
        </div>

        <div className="browse-toolbar__controls">
          <button
            type="button"
            className="browse-toolbar__filter-btn"
            onClick={() => {}}
            aria-label="Open filters"
          >
            Filters
          </button>
        </div>
      </div>

      <div className="browse-search">
        <input
          type="text"
          className="browse-search__input"
          placeholder="Search events…"
          value={filters.search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search events"
        />
      </div>

      {isLoading && (
        <div className="browse-loading">
          <CardSkeletonList count={4} />
        </div>
      )}

      {!isLoading && error && (
        <div className="browse-error">
          <EmptyState
            title="Something went wrong"
            description={error ?? ''}
            actionLabel="Try again"
            onAction={() => {
              setError(null);
              setIsLoading(true);
              setTimeout(() => setIsLoading(false), 500);
            }}
          />
        </div>
      )}

      {!isLoading && !error && resultsCount === 0 && (
        <div className="browse-empty">
          <EmptyState
            title={filters.search || activeFilterCount > 0 ? 'No events match your search' : 'No upcoming events'}
            description={
              filters.search || activeFilterCount > 0
                ? 'Try adjusting your search or filters.'
                : 'Check back soon for new events.'
            }
            actionLabel={filters.search || activeFilterCount > 0 ? 'Clear all' : undefined}
            onAction={clearAllFilters}
          />
        </div>
      )}

      {!isLoading && !error && resultsCount > 0 && (
        <div className="browse-grid">
          {sorted.map((event) => {
            const saved = isSaved(event.id);
            const ended = isEventEnded(event);
            return (
              <EventCard
                key={event.id}
                event={event}
                saved={saved}
                onToggleSave={() => toggleSave(event.id)}
                ended={ended}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BrowseScreen;
