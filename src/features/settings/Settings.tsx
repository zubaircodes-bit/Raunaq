import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../../app/useStore';
import { Button } from '../../components/Button';

export function Settings() {
  const { state } = useStore();
  const navigate = useNavigate();
  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <h1>Settings</h1>
      <p>Theme: {state.user.theme}</p>
      <p>Notifications: {state.user.notifications}</p>
      <p>
        Reviewer mode: {state.user.reviewerMode ? 'on' : 'off'} (local testing only, not secure)
      </p>
      <div
        style={{
          marginTop: 'var(--space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-2)',
        }}
      >
        <Button onClick={() => navigate('/')}>Back to browse</Button>
        <Link to="/admin">
          <Button variant="outline">Admin review queue</Button>
        </Link>
      </div>
    </div>
  );
}
