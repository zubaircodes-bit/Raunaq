import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { EventCard } from './components/EventCard';
import { Button } from './components/Button';
import { Chip } from './components/Chip';
import { EmptyState } from './components/EmptyState';
import { Skeleton } from './components/Skeleton';
import { DateBlock } from './components/DateBlock';
import { getApprovedEvents, getEventById, getPendingEvents } from './data/seed';
import { getSavedEvents, getEventStatusLabel } from './data/selectors';
import { filterEvents, sortEventsByStartDate } from './lib/dates';
import type { Event } from './types';
import './App.css';

const PAGE_TITLE = 'Raunaq · Pakistan';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link to="/" className="app-header__brand" onClick={(e) => {
          if (location.pathname === '/') e.preventDefault();
          else navigate('/');
        }}>
          <span className="app-header__brand-text">Raunaq</span>
          <span className="app-header__brand-dot">·</span>
          <span className="app-header__brand-sub">Pakistan</span>
        </Link>

        {!isHome && (
          <button
            type="button"
            className="app-header__back"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            ← Back
          </button>
        )}
      </div>
    </header>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/saved" element={<SavedPage />} />
      <Route path="/submit" element={<SubmitPage />} />
      <Route path="/review" element={<ReviewPage />} />
    </Routes>
  );
}

function HomePage() {
  return (
    <div className="page">
      <Header />
      <main className="page__main">
        <BrowseScreen />
      </main>
    </div>
  );
}

function BrowseScreen() {
  return <div className="browse-screen">Browse screen placeholder</div>;
}

function EventDetailPage() {
  return <div className="page"><Header /><div>Event detail placeholder</div></div>;
}

function SavedPage() {
  return <div className="page"><Header /><div>Saved view placeholder</div></div>;
}

function SubmitPage() {
  return <div className="page"><Header /><div>Submit form placeholder</div></div>;
}

function ReviewPage() {
  return <div className="page"><Header /><div>Review page placeholder</div></div>;
}
