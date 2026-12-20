import { useState } from 'react';
import { Chip } from '../components/Chip';
import { Button } from '../components/Button';
import type { EventCategory, EventFormat } from '../types';
import { getFilterOptions } from '../data/filterOptions';
import { getApprovedEvents } from '../data/seed';
import './FilterPanel.css';

export interface FilterPanelProps {
  filters: {
    search: string;
    cities: string[];
    categories: EventCategory[];
    formats: EventFormat[];
    dateRange: 'all' | 'this_week' | 'this_month' | 'custom';
    customStartDate: string | null;
    customEndDate: string | null;
    price: 'free' | 'paid' | 'any';
    showEnded: boolean;
  };
  onChange: (key: string, value: string | boolean) => void;
  onSetDateRange: (range: 'all' | 'this_week' | 'this_month' | 'custom', start?: string | null, end?: string | null) => void;
  onClearAll: () => void;
  onClose: () => void;
}

const DATE_RANGES: Array<{ value: 'all' | 'this_week' | 'this_month' | 'custom'; label: string }> = [
  { value: 'all', label: 'All dates' },
  { value: 'this_week', label: 'This week' },
  { value: 'this_month', label: 'This month' },
  { value: 'custom', label: 'Custom range' },
];

const PRICE_OPTIONS: Array<{ value: 'free' | 'paid' | 'any'; label: string }> = [
  { value: 'any', label: 'Any price' },
  { value: 'free', label: 'Free only' },
  { value: 'paid', label: 'Paid only' },
];

export function FilterPanel({
  filters,
  onChange,
  onSetDateRange,
  onClearAll,
  onClose,
}: FilterPanelProps) {
  const allEvents = getApprovedEvents();
  const { cities, categories, formats } = getFilterOptions(allEvents);
  const [customStart, setCustomStart] = useState(filters.customStartDate ?? '');
  const [customEnd, setCustomEnd] = useState(filters.customEndDate ?? '');

  const activeCount =
    filters.cities.length +
    filters.categories.length +
    filters.formats.length +
    (filters.dateRange !== 'all' ? 1 : 0) +
    (filters.price !== 'any' ? 1 : 0) +
    (filters.showEnded ? 1 : 0);

  return (
    <div className="filter-panel">
      <div className="filter-panel__overlay" onClick={onClose} />

      <div className="filter-panel__container">
        <div className="filter-panel__header">
          <h2 className="filter-panel__title">Filters</h2>
          <button
            type="button"
            className="filter-panel__close"
            onClick={onClose}
            aria-label="Close filters"
          >
            ×
          </button>
        </div>

        {activeCount > 0 && (
          <div className="filter-panel__chips">
            <span className="filter-panel__chips-label">Applied filters:</span>
            <div className="filter-panel__chips-list">
              {filters.cities.map((city) => (
                <Chip
                  key={`city-${city}`}
                  label={city}
                  removable
                  onRemove={() => onChange('city', city)}
                />
              ))}
              {filters.categories.map((cat) => (
                <Chip
                  key={`cat-${cat}`}
                  label={cat.replace(/_/g, ' ')}
                  removable
                  onRemove={() => onChange('category', cat)}
                />
              ))}
              {filters.formats.map((fmt) => (
                <Chip
                  key={`fmt-${fmt}`}
                  label={fmt.replace(/_/g, ' ')}
                  removable
                  onRemove={() => onChange('format', fmt)}
                />
              ))}
              {filters.dateRange !== 'all' && (
                <Chip
                  key="date-range"
                  label={filters.dateRange.replace(/_/g, ' ')}
                  removable
                  onRemove={() => onSetDateRange('all')}
                />
              )}
              {filters.price !== 'any' && (
                <Chip
                  key="price"
                  label={filters.price === 'free' ? 'Free' : 'Paid'}
                  removable
                  onRemove={() => onChange('price', 'any')}
                />
              )}
              {filters.showEnded && (
                <Chip
                  key="show-ended"
                  label="Show ended"
                  removable
                  onRemove={() => onChange('showEnded', false)}
                />
              )}
            </div>
            {activeCount > 0 && (
              <Button variant="outline" size="sm" onClick={onClearAll} className="filter-panel__clear-all">
                Clear all
              </Button>
            )}
          </div>
        )}

        <div className="filter-panel__body">
          <div className="filter-panel__section">
            <h3 className="filter-panel__section-title">City</h3>
            <div className="filter-panel__options">
              {cities.map((city) => {
                const selected = filters.cities.includes(city);
                return (
                  <button
                    key={`city-${city}`}
                    type="button"
                    className={`filter-panel__option ${selected ? 'filter-panel__option--selected' : ''}`}
                    onClick={() => onChange('city', city)}
                    aria-pressed={selected}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-panel__section">
            <h3 className="filter-panel__section-title">Category</h3>
            <div className="filter-panel__options">
              {categories.map((cat) => {
                const selected = filters.categories.includes(cat);
                return (
                  <button
                    key={`cat-${cat}`}
                    type="button"
                    className={`filter-panel__option ${selected ? 'filter-panel__option--selected' : ''}`}
                    onClick={() => onChange('category', cat)}
                    aria-pressed={selected}
                  >
                    {cat.replace(/_/g, ' ')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-panel__section">
            <h3 className="filter-panel__section-title">Format</h3>
            <div className="filter-panel__options">
              {formats.map((fmt) => {
                const selected = filters.formats.includes(fmt);
                return (
                  <button
                    key={`fmt-${fmt}`}
                    type="button"
                    className={`filter-panel__option ${selected ? 'filter-panel__option--selected' : ''}`}
                    onClick={() => onChange('format', fmt)}
                    aria-pressed={selected}
                  >
                    {fmt.replace(/_/g, ' ')}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-panel__section">
            <h3 className="filter-panel__section-title">Date range</h3>
            <div className="filter-panel__options">
              {DATE_RANGES.map((dr) => {
                const selected = filters.dateRange === dr.value;
                return (
                  <button
                    key={`date-${dr.value}`}
                    type="button"
                    className={`filter-panel__option ${selected ? 'filter-panel__option--selected' : ''}`}
                    onClick={() => {
                      if (dr.value === 'custom') {
                        onSetDateRange('custom', customStart || undefined, customEnd || undefined);
                      } else {
                        onSetDateRange(dr.value);
                      }
                    }}
                    aria-pressed={selected}
                  >
                    {dr.label}
                  </button>
                );
              })}
            </div>
            {filters.dateRange === 'custom' && (
              <div className="filter-panel__custom-dates">
                <label className="filter-panel__date-label">From</label>
                <input
                  type="date"
                  className="filter-panel__date-input"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                />
                <label className="filter-panel__date-label">To</label>
                <input
                  type="date"
                  className="filter-panel__date-input"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="filter-panel__section">
            <h3 className="filter-panel__section-title">Price</h3>
            <div className="filter-panel__options">
              {PRICE_OPTIONS.map((po) => {
                const selected = filters.price === po.value;
                return (
                  <button
                    key={`price-${po.value}`}
                    type="button"
                    className={`filter-panel__option ${selected ? 'filter-panel__option--selected' : ''}`}
                    onClick={() => onChange('price', po.value)}
                    aria-pressed={selected}
                  >
                    {po.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-panel__section">
            <label className="filter-panel__toggle">
              <input
                type="checkbox"
                checked={filters.showEnded}
                onChange={() => onChange('showEnded', !filters.showEnded)}
              />
              Show past events
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
