import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { BrowseScreen } from './pages/BrowseScreen';
import { SavedPage } from './pages/SavedPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { SubmitPage } from './pages/SubmitPage';
import './App.css';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const isSaved = location.pathname === '/saved';
  const isSubmit = location.pathname === '/submit';
  const isReview = location.pathname === '/review';

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link
          to="/"
          className="app-header__brand"
          onClick={(e) => {
            if (location.pathname === '/') e.preventDefault();
            else navigate('/');
          }}
        >
          <span className="app-header__brand-text">Raunaq</span>
          <span className="app-header__brand-dot">·</span>
          <span className="app-header__brand-sub">Pakistan</span>
        </Link>

        <nav className="app-header__nav">
          <Link
            to="/"
            className={`app-header__nav-link${isHome ? ' app-header__nav-link--active' : ''}`}
          >
            Browse
          </Link>
          <Link
            to="/saved"
            className={`app-header__nav-link${isSaved ? ' app-header__nav-link--active' : ''}`}
          >
            Saved
          </Link>
        </nav>

        <a href="/submit" className="app-header__submit">
          Submit event
        </a>

        {!isHome && !isSaved && !isSubmit && !isReview && (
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

function ReviewPage() {
  return (
    <div className="page">
      <Header />
      <div className="placeholder">Review page placeholder</div>
    </div>
  );
}
