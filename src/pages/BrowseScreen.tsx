import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/EmptyState';
import { CardSkeletonList } from '../components/Skeleton';
import { FilterPanel } from '../components/FilterPanel';
import { createStore } from '../data/store';
import { getApprovedEvents } from '../data/seed';
import { filterEvents, sortEventsByStartDate, isEventEnded } from '../lib/dates';
import { useAuth } from '../contexts/AuthContext';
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
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<{
  search: string;
  cities: string[];
  categories: EventCategory[];
  formats: EventFormat[];
  dateRange: 'all' | 'this_week' | 'this_month' | 'custom';
  customStartDate: string | null;
  customEndDate: string | null;
  price: 'free' | 'paid' | 'any';
  showEnded: boolean;
}>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showEnded, setShowEnded] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(store.state.user.savedEventIds);

  const allEvents = getApprovedEvents();

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setSavedIds(store.state.user.savedEventIds);
    });
    return unsubscribe;
  }, [store]);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Debounce search input by 250ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const setSearch = useCallback((value: string) => {
    setFilters((prev) => ({ ...prev, search: value }));
  }, []);

  const toggleFilter = useCallback((key: string, value: string | boolean) => {
    setFilters((prev) => {
      const next = { ...prev };
      switch (key) {
        case 'city': {
          const cities = prev.cities.includes(value as string)
            ? prev.cities.filter((c) => c !== value)
            : [...prev.cities, value as string];
          return { ...next, cities };
        }
        case 'category': {
          const cats = prev.categories.includes(value as EventCategory)
            ? prev.categories.filter((c) => c !== value)
            : [...prev.categories, value as EventCategory];
          return { ...next, categories: cats };
        }
        case 'format': {
          const fmts = prev.formats.includes(value as EventFormat)
            ? prev.formats.filter((f) => f !== value)
            : [...prev.formats, value as EventFormat];
          return { ...next, formats: fmts };
        }
        case 'price': {
          return { ...next, price: value as typeof DEFAULT_FILTERS.price };
        }
        case 'showEnded': {
          return { ...next, showEnded: value as boolean };
        }
        default:
          return prev;
      }
    });
  }, []);

  const setDateRange = useCallback(
    (range: 'all' | 'this_week' | 'this_month' | 'custom', start?: string | null, end?: string | null) => {
      setFilters((prev) => ({ ...prev, dateRange: range, customStartDate: start ?? null, customEndDate: end ?? null }));
    },
    []
  );

  const clearAllFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setShowEnded(false);
    setIsFilterOpen(false);
  }, []);

  const isSaved = (eventId: string) => savedIds.includes(eventId);
  const toggleSave = (eventId: string) => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    if (isSaved(eventId)) {
      store.dispatch({ type: 'UNSAVE_EVENT', payload: eventId });
    } else {
      store.dispatch({ type: 'SAVE_EVENT', payload: eventId });
    }
  };

  const includePast = filters.showEnded || showEnded;
  const filtered = filterEvents(allEvents, {
    ...filters,
    search: debouncedSearch,
    showEnded: includePast,
    status: 'approved',
  });
  const sorted = sortEventsByStartDate(filtered);
  const resultsCount = sorted.length;

  const searchChip = debouncedSearch.length > 0 ? 1 : 0;
  const activeFilterCount =
    searchChip +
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
            className={`browse-toolbar__filter-btn${isFilterOpen ? ' browse-toolbar__filter-btn--active' : ''}`}
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            aria-label="Open filters"
            aria-expanded={isFilterOpen}
          >
            Filters
          </button>
        </div>
      </div>

      {isFilterOpen && (
        <FilterPanel
          filters={filters}
          onChange={toggleFilter}
          onSetDateRange={setDateRange}
          onClearAll={clearAllFilters}
          onClose={() => setIsFilterOpen(false)}
        />
      )}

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
            title={debouncedSearch || activeFilterCount > 0 ? 'No events match your search' : 'No upcoming events'}
            description={
              debouncedSearch || activeFilterCount > 0
                ? 'Try adjusting your search or filters.'
                : 'Check back soon for new events.'
            }
            actionLabel={debouncedSearch || activeFilterCount > 0 ? 'Clear all' : undefined}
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
