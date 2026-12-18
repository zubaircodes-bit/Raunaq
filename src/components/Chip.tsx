import './Chip.css';

export interface ChipProps {
  label: string;
  onRemove?: () => void;
  removable?: boolean;
  className?: string;
}

export function Chip({ label, onRemove, removable, className }: ChipProps) {
  return (
    <span
      className={['chip', className].filter(Boolean).join(' ')}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
    >
      {label}
      {removable && onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${label} filter`}
          onClick={onRemove}
          style={{
            background: 'none',
            border: 'none',
            padding: 2,
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
            lineHeight: 1,
          }}
        >
          &times;
        </button>
      ) : null}
    </span>
  );
}
