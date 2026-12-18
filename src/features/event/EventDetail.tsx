import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../../app/useStore';
import { Button } from '../../components/Button';

export function EventDetail() {
  const { state } = useStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const event = state.events.find((e) => e.id === id);

  if (!event) {
    return (
      <div style={{ padding: 'var(--space-4)' }}>
        <h1>Event not found</h1>
        <Button variant="outline" onClick={() => navigate('/')}>
          Back to browse
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <h1>{event.title}</h1>
      <p>{event.description}</p>
      <p>
        {new Date(event.startsAt).toLocaleString()} ·{event.city ?? 'Online'} ·{event.format}
      </p>
      <p>Organizer: {event.organizerId}</p>
      <Button variant="outline" onClick={() => navigate('/')}>
        Back to browse
      </Button>
    </div>
  );
}
