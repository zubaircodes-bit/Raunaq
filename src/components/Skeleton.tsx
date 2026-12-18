import './Skeleton.css';

export function EventCardSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton-card__top">
        <span className="skeleton skeleton--pill" />
        <span className="skeleton skeleton--pill skeleton--short" />
      </div>
      <div className="skeleton-card__main">
        <span className="skeleton skeleton--date" />
        <div className="skeleton-card__lines">
          <span className="skeleton skeleton--title" />
          <span className="skeleton skeleton--line" />
          <span className="skeleton skeleton--line skeleton--short" />
        </div>
      </div>
    </div>
  );
}

export function CardSkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="skeleton-list" role="status" aria-label="Loading events">
      {Array.from({ length: count }, (_, i) => (
        <EventCardSkeleton key={i} />
      ))}
      <span className="sr-only">Loading events&hellip;</span>
    </div>
  );
}
