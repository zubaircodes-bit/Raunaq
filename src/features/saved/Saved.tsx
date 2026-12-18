import { useNavigate } from 'react-router-dom';
import { useStore } from '../../app/useStore';
import { getSavedEvents } from '../../data/selectors';
import { EmptyState } from '../../components/EmptyState';

export function Saved() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const saved = getSavedEvents(
    state.events.filter((e) => e.status === 'approved'),
    state.user.savedEventIds
  );

  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <h1>Saved Events</h1>
      {saved.length === 0 ? (
        <EmptyState
          title="No saved events yet"
          description="Save events from Browse to see them here."
          actionLabel="Go to Browse"
          onAction={() => navigate('/')}
        />
      ) : (
        saved.map((e) => (
          <div key={e.id} style={{ marginBottom: 'var(--space-4)' }}>
            <h3>{e.title}</h3>
            <p>
              {new Date(e.startsAt).toLocaleString()} · {e.city ?? 'Online'}
            </p>
            <button
              type="button"
              onClick={() => dispatch({ type: 'UNSAVE_EVENT', payload: e.id })}
              style={{
                marginTop: 'var(--space-2)',
                background: 'none',
                border: 'none',
                color: 'var(--color-primary)',
                cursor: 'pointer',
              }}
            >
              Unsave
            </button>
          </div>
        ))
      )}
    </div>
  );
}
