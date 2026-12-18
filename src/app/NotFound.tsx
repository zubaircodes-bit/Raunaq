import { useNavigate } from 'react-router-dom';

export function NotFound() {
  const navigate = useNavigate();
  return (
    <div
      style={{
        padding: 'var(--space-4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '60svh',
        textAlign: 'center',
      }}
    >
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist.</p>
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
        Go to Browse
      </button>
    </div>
  );
}
