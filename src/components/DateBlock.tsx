import './DateBlock.css';

export interface DateBlockProps {
  startsAt: string;
  size?: 'md' | 'lg';
  tone?: 'mint' | 'peach' | 'blush' | 'lemon';
}

export function DateBlock({ startsAt, size = 'md', tone = 'mint' }: DateBlockProps) {
  const date = new Date(startsAt);
  const day = date.toLocaleDateString(undefined, { day: '2-digit' });
  const month = date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase();
  const year = date.getFullYear();
  return (
    <div className={`date-block date-block--${size} date-block--${tone}`}>
      <span className="date-block__day">{day}</span>
      <span className="date-block__month">{month}</span>
      <span className="date-block__year">{year}</span>
    </div>
  );
}
