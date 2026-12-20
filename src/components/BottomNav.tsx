import { Link, useLocation } from 'react-router-dom';
import { HomeIcon, BookmarkIcon } from './Icons';
import './BottomNav.css';

type BottomNavItem = {
  to: string;
  icon: React.ComponentType<{ size?: number; fill?: string; className?: string }>;
  label: string;
};

const NAV_ITEMS: BottomNavItem[] = [
  { to: '/', icon: HomeIcon, label: 'Browse' },
  { to: '/saved', icon: BookmarkIcon, label: 'Saved' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav" aria-label="Primary">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.to;
        return (
          <Link
            key={item.label}
            to={item.to}
            className={`bottom-nav__item${isActive ? ' bottom-nav__item--active' : ''}`}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            title={item.label}
          >
            <Icon size={22} fill="currentColor" />
          </Link>
        );
      })}
    </nav>
  );
}
