import type { Event } from '../types/index';
import { Button } from './Button';
import { Chip } from './Chip';
import './EventCard.css';

export interface EventCardProps {
  event: Event;
  saved: boolean;
  onSave: () => void;
}

export function EventCard({ event, saved, onSave }: EventCardProps) {
  const start = new Date(event.startsAt);
  const dateStr = start.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeStr = start.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className="event-card">
      <div className="event-card__header">
        <div className="event-card__tags">
          <Chip label={event.category.replace(/_/g, ' ')} />
          <Chip label={event.format.replace(/_/g, ' ')} />
        </div>
        <Chip label={event.city ?? 'Online'} />
      </div>
      <h3 className="event-card__title">{event.title}</h3>
      <div className="event-card__meta">
        <span>
          {dateStr} · {timeStr}
        </span>
        <span>{event.organizerId}</span>
      </div>
      <div className="event-card__actions">
        <Button variant="outline" size="sm" onClick={onSave} aria-pressed={saved}>
          {saved ? 'Saved' : 'Save'}
        </Button>
      </div>
    </article>
  );
}
