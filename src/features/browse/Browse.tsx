import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { filterEvents, sortByStartAsc, countResults } from '../../data/selectors';
import { useStore } from '../../app/useStore';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { EventCard } from '../../components/EventCard';
import './Browse.css';

const PAGE_SIZE = 12;

const CITIES = [
  { value: 'Lahore', label: 'Lahore' },
  { value: 'Karachi', label: 'Karachi' },
  { value: 'Islamabad', label: 'Islamabad' },
  { value: 'Other Pakistani cities', label: 'Other Pakistani cities' },
  { value: 'Online', label: 'Online' },
] as const;

const CATEGORIES = [
  'hackathon',
  'competition',
  'meetup',
  'design',
  'tech_talk',
  'workshop',
] as const;

const FORMATS = ['online', 'in_person', 'hybrid'] as const;

const DATE_RANGES = [
  { value: 'this_week', label: 'This week' },
  { value: 'this_month', label: 'This month' },
  { value: 'custom', label: 'Custom' },
] as const;

const PRICES = [
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
  { value: 'any', label: 'Any' },
] as const;

type BrowseFilters = {
  city?: string | null;
  category?: string;
  format?: string;
  dateRange?: string;
  customStart?: string;
  customEnd?: string;
  price?: string;
  includePast?: boolean;
};

export function Browse() {
  const { state, dispatch } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [filters, setFilters] = useState<BrowseFilters>({
    city: searchParams.get('city') || undefined,
    category: searchParams.get('category') || undefined,
    format: searchParams.get('format') || undefined,
    dateRange: searchParams.get('date_range') || undefined,
    customStart: searchParams.get('custom_start') || undefined,
    customEnd: searchParams.get('custom_end') || undefined,
    price: searchParams.get('price') || undefined,
    includePast: searchParams.get('include_past') === 'true',
  });
  const [openFilters, setOpenFilters] = useState(false);
  const [page, setPage] = useState(1);
  const resetPage = () => setPage(1);

  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (filters.city) next.set('city', filters.city);
    if (filters.category) next.set('category', filters.category);
    if (filters.format) next.set('format', filters.format);
    if (filters.dateRange) next.set('date_range', filters.dateRange);
    if (filters.customStart) next.set('custom_start', filters.customStart);
    if (filters.customEnd) next.set('custom_end', filters.customEnd);
    if (filters.price) next.set('price', filters.price);
    if (filters.includePast) next.set('include_past', 'true');
    setSearchParams(next, { replace: true });
  }, [query, filters, setSearchParams]);

  const allEvents = state.events.filter((e) => e.status === 'approved');

  const filtered = useMemo(() => {
    return sortByStartAsc(
      filterEvents(allEvents, {
        query,
        city: filters.city,
        category: filters.category,
        format: filters.format,
        dateRange: filters.dateRange as any,
        customStart: filters.customStart,
        customEnd: filters.customEnd,
        price: filters.price as any,
        includePast: !!filters.includePast,
      })
    );
  }, [allEvents, query, filters]);

  const pageEvents = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = page * PAGE_SIZE < filtered.length;

  const activeFilters = [
    query ? { label: `Search: ${query}`, key: 'q' } : null,
    filters.city ? { label: `City: ${filters.city}`, key: 'city' } : null,
    filters.category ? { label: `Category: ${filters.category}`, key: 'category' } : null,
    filters.format ? { label: `Format: ${filters.format}`, key: 'format' } : null,
    filters.dateRange ? { label: `Date: ${filters.dateRange}`, key: 'date_range' } : null,
    filters.price ? { label: `Price: ${filters.price}`, key: 'price' } : null,
    filters.includePast ? { label: 'Past events', key: 'include_past' } : null,
  ].filter((f): f is { label: string; key: string } => f !== null);

  const savedIds = state.user.savedEventIds;

  const clearFilter = (key: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete(key);
      return next;
    });
    if (key === 'q') setQuery('');
    if (key === 'city') setFilters((f) => ({ ...f, city: undefined }));
    if (key === 'category') setFilters((f) => ({ ...f, category: undefined }));
    if (key === 'format') setFilters((f) => ({ ...f, format: undefined }));
    if (key === 'date_range') setFilters((f) => ({ ...f, dateRange: undefined }));
    if (key === 'custom_start') setFilters((f) => ({ ...f, customStart: undefined }));
    if (key === 'custom_end') setFilters((f) => ({ ...f, customEnd: undefined }));
    if (key === 'price') setFilters((f) => ({ ...f, price: undefined }));
    if (key === 'include_past') setFilters((f) => ({ ...f, includePast: false }));
    resetPage();
  };

  const clearAll = () => {
    setSearchParams({});
    setQuery('');
    setFilters({
      city: undefined,
      category: undefined,
      format: undefined,
      dateRange: undefined,
      customStart: undefined,
      customEnd: undefined,
      price: undefined,
      includePast: false,
    });
    setPage(1);
  };

  const toggleSave = (eventId: string) => {
    if (savedIds.includes(eventId)) {
      dispatch({ type: 'UNSAVE_EVENT', payload: eventId });
    } else {
      dispatch({ type: 'SAVE_EVENT', payload: eventId });
    }
  };

  const loadMore = () => setPage((p) => p + 1);

  return (
    <div className="browse">
      <header className="browse__header">
        <div className="browse__title">
          <h1>Upcoming Events</h1>
          <p>{countResults(filtered)} results</p>
        </div>
        <div className="browse__toolbar">
          <Button variant="outline" size="sm" onClick={() => setOpenFilters(true)}>
            Filters
          </Button>
        </div>
      </header>

      <div className="browse__body">
        <div className="browse__search">
          <input
            type="search"
            placeholder="Search events, city, organizer, category"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetPage();
            }}
            aria-label="Search events"
          />
        </div>

        {activeFilters.length > 0 ? (
          <div className="browse__chips">
            <span className="browse__chips-label">Active filters:</span>
            {activeFilters.map((f) => (
              <Chip key={f.key} label={f.label} removable onRemove={() => clearFilter(f.key)} />
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="browse__clear-all"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                fontSize: 'var(--type-scale-0)',
                fontWeight: 600,
                cursor: 'pointer',
                marginLeft: 12,
              }}
            >
              Clear all
            </button>
          </div>
        ) : null}

        <div className="browse__list">
          {filtered.length === 0 ? (
            <EmptyState
              title="No events match your search"
              description="Try clearing some filters or broadening your search."
              actionLabel="Clear all filters"
              onAction={clearAll}
            />
          ) : (
            pageEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                saved={savedIds.includes(event.id)}
                onSave={() => toggleSave(event.id)}
              />
            ))
          )}
          {hasMore ? (
            <div className="browse__load-more">
              <Button variant="outline" onClick={loadMore} block>
                Load more
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      <FilterPanel
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        filters={filters}
        onChange={(next) => {
          setFilters(() => next);
          resetPage();
        }}
      />
    </div>
  );
}

type FilterPanelProps = {
  open: boolean;
  onClose: () => void;
  filters: BrowseFilters;
  onChange: (next: BrowseFilters) => void;
};

function FilterPanel({ open, onClose, filters, onChange }: FilterPanelProps) {
  if (!open) return null;

  const set = (updater: (f: BrowseFilters) => BrowseFilters) => {
    onChange(updater(filters));
  };

  return (
    <div className="filter-panel__backdrop" onClick={onClose}>
      <div className="filter-panel" onClick={(e) => e.stopPropagation()}>
        <div className="filter-panel__header">
          <h2>Filters</h2>
          <button type="button" onClick={onClose} className="filter-panel__close">
            &times;
          </button>
        </div>
        <div className="filter-panel__body">
          <div className="filter-section">
            <label className="filter-section__label">City</label>
            <div className="filter-options">
              {CITIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={[
                    'filter-option',
                    filters.city === c.value ? 'filter-option--active' : '',
                  ].join(' ')}
                  onClick={() =>
                    set((f) => ({
                      ...f,
                      city: filters.city === c.value ? undefined : c.value,
                    }))
                  }
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <label className="filter-section__label">Category</label>
            <div className="filter-options">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={[
                    'filter-option',
                    filters.category === c ? 'filter-option--active' : '',
                  ].join(' ')}
                  onClick={() =>
                    set((f) => ({
                      ...f,
                      category: filters.category === c ? undefined : c,
                    }))
                  }
                >
                  {c.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <label className="filter-section__label">Format</label>
            <div className="filter-options">
              {FORMATS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={[
                    'filter-option',
                    filters.format === f ? 'filter-option--active' : '',
                  ].join(' ')}
                  onClick={() =>
                    set((s) => ({
                      ...s,
                      format: filters.format === f ? undefined : f,
                    }))
                  }
                >
                  {f.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <label className="filter-section__label">Price</label>
            <div className="filter-options">
              {PRICES.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={[
                    'filter-option',
                    filters.price === p.value ? 'filter-option--active' : '',
                  ].join(' ')}
                  onClick={() =>
                    set((s) => ({
                      ...s,
                      price: filters.price === p.value ? undefined : p.value,
                    }))
                  }
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <label className="filter-section__label">Date range</label>
            <div className="filter-options">
              {DATE_RANGES.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  className={[
                    'filter-option',
                    filters.dateRange === d.value ? 'filter-option--active' : '',
                  ].join(' ')}
                  onClick={() =>
                    set((s) => ({
                      ...s,
                      dateRange: filters.dateRange === d.value ? undefined : d.value,
                      ...(d.value !== 'custom'
                        ? { customStart: undefined, customEnd: undefined }
                        : {}),
                    }))
                  }
                >
                  {d.label}
                </button>
              ))}
              {filters.dateRange === 'custom' && (
                <div className="filter-custom">
                  <label>From</label>
                  <input
                    type="date"
                    value={filters.customStart ?? ''}
                    onChange={(e) => set((s) => ({ ...s, customStart: e.target.value }))}
                  />
                  <label>To</label>
                  <input
                    type="date"
                    value={filters.customEnd ?? ''}
                    onChange={(e) => set((s) => ({ ...s, customEnd: e.target.value }))}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="filter-section">
            <label className="filter-section__label checkbox">
              <input
                type="checkbox"
                checked={!!filters.includePast}
                onChange={(e) => set((s) => ({ ...s, includePast: e.target.checked }))}
              />
              Include past events
            </label>
          </div>
        </div>
        <div className="filter-panel__footer">
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
