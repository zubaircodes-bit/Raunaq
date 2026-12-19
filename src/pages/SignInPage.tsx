import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { sendSignInCode } from '../lib/api';
import { ArrowLeftIcon } from '../components/Icons';
import './SignIn.css';

export function SignInPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!email || !email.includes('@')) {
      setMessage({ type: 'error', text: 'Please enter a valid email' });
      return;
    }
    setIsSendingCode(true);
    try {
      const result = await sendSignInCode(email);
      setMessage({ type: 'success', text: result.message || 'Code sent' });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send code';
      if (errorMessage.includes('blocked')) {
        setMessage({ type: 'error', text: 'Account is blocked' });
      } else {
        setMessage({ type: 'error', text: 'Failed to send code' });
      }
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!email || !code) {
      setMessage({ type: 'error', text: 'Email and code required' });
      return;
    }
    setIsVerifying(true);
    try {
      await signIn(email, code);
      setMessage({ type: 'success', text: 'Signed in successfully' });
      navigate('/');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Invalid code or expired';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">
        <h1 className="signin-title">Sign in to Raunaq</h1>
        <p className="signin-subtitle">Enter your email, we'll send you a 6-digit code.</p>
        {message && (
          <div className={`signin-message signin-message--${message.type}`}>{message.text}</div>
        )}
        <form onSubmit={handleSendCode} className="signin-form">
          <div className="signin-field">
            <label className="signin-label">Email</label>
            <input
              type="email"
              className="signin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <button type="submit" className="signin-button" disabled={isSendingCode}>
            {isSendingCode ? 'Sending...' : 'Send Code'}
          </button>
        </form>
        {email && (
          <form onSubmit={handleVerify} className="signin-form">
            <div className="signin-field">
              <label className="signin-label">6-digit code</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="signin-input"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
              />
            </div>
            <button type="submit" className="signin-button" disabled={isVerifying}>
              {isVerifying ? 'Verifying...' : 'Verify'}
            </button>
          </form>
        )}
        <Link to="/" className="signin-back">
          <ArrowLeftIcon size={14} fill="currentColor" />
          <span className="tracking-wide">Back to events</span>
        </Link>
      </div>
    </div>
  );
}

export default SignInPage;
