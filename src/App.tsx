import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { BrowseScreen } from './pages/BrowseScreen';
import { SavedPage } from './pages/SavedPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { SubmitPage } from './pages/SubmitPage';
import { SignInPage } from './pages/SignInPage';
import { AdminPage } from './pages/AdminPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ArrowLeftIcon } from './components/Icons';
import './App.css';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut, isAuthenticated } = useAuth();

  const isHome = location.pathname === '/';
  const isSaved = location.pathname === '/saved';
  const isSubmit = location.pathname === '/submit';
  const isReview = location.pathname === '/review';
  const isSignIn = location.pathname === '/signin';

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

        {isAuthenticated ? (
          <div className="app-header__user">
            <span className="app-header__user-name">{user?.displayName}</span>
            <button type="button" className="app-header__signout" onClick={() => signOut()}>
              Sign out
            </button>
          </div>
        ) : (
          <button type="button" className="app-header__signin" onClick={() => navigate('/signin')}>
            Sign in
          </button>
        )}

        {!isHome && !isSaved && !isSubmit && !isReview && !isSignIn && (
          <button
            type="button"
            className="app-header__back"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ArrowLeftIcon size={14} fill="currentColor" />
            <span className="tracking-wide">Back</span>
          </button>
        )}
      </div>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/submit" element={<SubmitPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </AuthProvider>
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
