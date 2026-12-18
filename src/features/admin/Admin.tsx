import { useNavigate } from 'react-router-dom';

export function Admin() {
  const navigate = useNavigate();
  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <h1>Review Queue</h1>
      <p>Admin review queue coming in the next milestone.</p>
      <button
        type="button"
        onClick={() => navigate('/settings')}
        style={{
          marginTop: 'var(--space-4)',
          background: 'none',
          border: 'none',
          color: 'var(--color-primary)',
          cursor: 'pointer',
        }}
      >
        Back to settings
      </button>
    </div>
  );
}
