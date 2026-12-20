import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { fetchProfiles, updateProfileRole, blockProfile, unblockProfile, getSessionId } from '../lib/api';
import { ArrowLeftIcon } from '../components/Icons';
import './Admin.css';

const ROLES = ['user', 'reviewer', 'admin'] as const;

export function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [blockTarget, setBlockTarget] = useState<string | null>(null);
  const [blockReason, setBlockReason] = useState('');

  const isAdmin = isAuthenticated && user?.role === 'admin';

  const loadProfiles = useCallback(async () => {
    const sessionId = getSessionId();
    if (!sessionId) return;
    setIsLoading(true);
    try {
      const profiles = await fetchProfiles(sessionId);
      setProfiles(profiles);
      setError(null);
    } catch {
      setError('Failed to load profiles');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadProfiles();
    } else {
      setIsLoading(false);
    }
  }, [isAdmin, loadProfiles]);

  const handleRoleChange = useCallback(async (profileId: string, role: string) => {
    const sessionId = getSessionId();
    if (!sessionId) return;
    try {
      await updateProfileRole(profileId, role, sessionId);
      setProfiles((prev) =>
        prev.map((p) => (p.id === profileId ? { ...p, role } : p))
      );
      setMessage({ type: 'success', text: 'Role updated' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to update role' });
    }
  }, []);

  const handleBlock = useCallback(async (profileId: string, reason: string) => {
    const sessionId = getSessionId();
    if (!sessionId) return;
    if (!reason.trim()) {
      setMessage({ type: 'error', text: 'Block reason is required' });
      return;
    }
    try {
      await blockProfile(profileId, reason, sessionId);
      setProfiles((prev) =>
        prev.map((p) => (p.id === profileId ? { ...p, blocked: true, blockReason: reason } : p))
      );
      setBlockTarget(null);
      setBlockReason('');
      setMessage({ type: 'success', text: 'Account blocked' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to block account' });
    }
  }, []);

  const handleUnblock = useCallback(async (profileId: string) => {
    const sessionId = getSessionId();
    if (!sessionId) return;
    try {
      await unblockProfile(profileId, sessionId);
      setProfiles((prev) =>
        prev.map((p) => (p.id === profileId ? { ...p, blocked: false, blockReason: null } : p))
      );
      setMessage({ type: 'success', text: 'Account unblocked' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to unblock account' });
    }
  }, []);

  if (!isAdmin) {
    return (
      <div className="admin-page">
        <div className="admin-card">
          <h1>Admin Access Required</h1>
          <p>Only admins can manage accounts. Sign in with an admin account to continue.</p>
          <Link to="/signin" className="admin-button">Sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <Link to="/" className="admin-back">
          <ArrowLeftIcon size={14} fill="currentColor" />
          <span className="tracking-wide">Back to events</span>
        </Link>
        <h1>Admin: Accounts</h1>
      </header>

      {message && (
        <div className={`admin-message admin-message--${message.type}`}>{message.text}</div>
      )}

      {isLoading && <div className="admin-loading">Loading profiles...</div>}
      {error && <div className="admin-error">{error}</div>}

      {!isLoading && !error && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Display name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id} className={p.blocked ? 'admin-row--blocked' : ''}>
                  <td>{p.email}</td>
                  <td>{p.displayName}</td>
                  <td>
                    <select
                      value={p.role}
                      onChange={(e) => handleRoleChange(p.id, e.target.value)}
                      className="admin-select"
                      disabled={p.id === user?.id}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {p.blocked ? (
                      <span className="admin-status admin-status--blocked">Blocked: {p.blockReason}</span>
                    ) : (
                      <span className="admin-status admin-status--active">Active</span>
                    )}
                  </td>
                  <td>
                    {p.id !== user?.id && (
                      p.blocked ? (
                        <button
                          type="button"
                          className="admin-btn admin-btn--unblock"
                          onClick={() => handleUnblock(p.id)}
                        >
                          Unblock
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="admin-btn admin-btn--block"
                          onClick={() => setBlockTarget(p.id)}
                        >
                          Block
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {blockTarget && (
        <div className="admin-modal-overlay" onClick={() => setBlockTarget(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Block Account</h2>
            <p>Blocking prevents sign-in, saving, and submitting. The account keeps its history.</p>
            <label className="admin-modal__label">Reason (required)</label>
            <textarea
              dir="auto"
              className="admin-modal__textarea"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              rows={3}
              placeholder="Why is this account being blocked?"
            />
            <div className="admin-modal__actions">
              <button
                type="button"
                className="admin-btn admin-btn--cancel"
                onClick={() => setBlockTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--confirm"
                onClick={() => handleBlock(blockTarget, blockReason)}
                disabled={!blockReason.trim()}
              >
                Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
