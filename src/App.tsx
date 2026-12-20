import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { supabase } from './lib/supabase';
import { BrowseScreen } from './pages/BrowseScreen';
import { SavedPage } from './pages/SavedPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { SubmitPage } from './pages/SubmitPage';
import { SignInPage } from './pages/SignInPage';
import { AdminPage } from './pages/AdminPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ArrowLeftIcon } from './components/Icons';
import { Logo } from './components/Logo';
import { BottomNav } from './components/BottomNav';
import './App.css';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut, isAuthenticated, isLoading } = useAuth();

  const isHome = location.pathname === '/';
  const isSaved = location.pathname === '/saved';
  const isSubmit = location.pathname === '/submit';
  const isReview = location.pathname === '/review';
  const isSignIn = location.pathname === '/signin';

  const handleSignOut = () => {
    signOut().then(() => navigate('/'));
  };

  const [demoOpen, setDemoOpen] = useState(false);
  const [demoError, setDemoError] = useState('');

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDemoError('');
    const form = e.currentTarget as HTMLFormElement;
    const username = (form.elements.namedItem('username') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;
    const expectedPassword = import.meta.env.VITE_DEMO_PASSWORD ?? '';
    if (username === 'admin' && password === expectedPassword) {
      const { error } = await supabase.auth.signInWithPassword({
        email: 'admin@demo.raunaq.test',
        password: expectedPassword,
      });
      if (error) {
        setDemoError(error.message.includes('blocked') ? 'Account is blocked' : 'Sign in failed');
      } else {
        setDemoOpen(false);
      }
    } else {
      setDemoError('Wrong username or password');
    }
  };

  const demoEnabled = import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';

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
          <Logo width={140} height={105} />
        </Link>

        {demoEnabled && !isAuthenticated && (
          <button type="button" className="app-header__demo" onClick={() => { setDemoError(''); setDemoOpen(true); }}>
            Test organizer
          </button>
        )}
        <a href="/submit" className="app-header__submit">
          Submit event
        </a>

        {isLoading ? null : isAuthenticated ? (
          <div className="app-header__user">
            <span className="app-header__user-name">{user?.email}</span>
            <button type="button" className="app-header__signout" onClick={handleSignOut}>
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
      {demoOpen && !isAuthenticated && demoEnabled && (
        <div className="app-header__demo-panel">
          <div className="demo-header-row">
            <h3 className="demo-title">Test organizer login</h3>
            <button type="button" className="demo-close" onClick={() => setDemoOpen(false)} aria-label="Close">
              ×
            </button>
          </div>
          <form onSubmit={handleDemoSubmit} className="demo-form">
            <div className="demo-field">
              <label className="demo-label">Username</label>
              <input name="username" type="text" defaultValue="admin" className="demo-input" />
            </div>
            <div className="demo-field">
              <label className="demo-label">Password</label>
              <input name="password" type="password" className="demo-input" />
            </div>
            {demoError && <div className="demo-error">{demoError}</div>}
            <div className="demo-actions">
              <button type="submit" className="demo-submit">Sign in</button>
              <button type="button" className="demo-cancel" onClick={() => setDemoOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app-layout">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/submit" element={<SubmitPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
        <BottomNav />
      </div>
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
