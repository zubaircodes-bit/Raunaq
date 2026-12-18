import './Chip.css';

export type ChipTone = 'plain' | 'ink' | 'mint' | 'peach' | 'blush' | 'lemon';

export interface ChipProps {
  label: string;
  tone?: ChipTone;
  onRemove?: () => void;
  removable?: boolean;
  className?: string;
}

export function Chip({ label, tone = 'plain', onRemove, removable, className }: ChipProps) {
  return (
    <span className={['chip', `chip--${tone}`, className].filter(Boolean).join(' ')}>
      {label}
      {removable && onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${label} filter`}
          onClick={onRemove}
          className="chip__remove"
        >
          &times;
        </button>
      ) : null}
    </span>
  );
}
