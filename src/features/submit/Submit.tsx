import { useNavigate } from 'react-router-dom';

export function Submit() {
  const navigate = useNavigate();
  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <h1>Submit an Event</h1>
      <p>Submission form coming in the next milestone.</p>
      <button
        type="button"
        onClick={() => navigate('/')}
        style={{
          marginTop: 'var(--space-4)',
          background: 'none',
          border: 'none',
          color: 'var(--color-primary)',
          cursor: 'pointer',
        }}
      >
        Back to browse
      </button>
    </div>
  );
}
