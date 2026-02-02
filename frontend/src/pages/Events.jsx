import { useState, useEffect } from 'react';
import { getEvents } from '../api';
import PageTitle from '../components/PageTitle';
import Alert from '../components/Alert';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageTitle title="Événements" subtitle="Découvrez les prochains événements." />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageTitle title="Événements" />
        <Alert variant="error">{error}</Alert>
      </div>
    );
  }

  return (
    <div>
      <PageTitle title="Événements" subtitle="Découvrez les prochains événements." />
      {events.length === 0 ? (
        <EmptyState
          message="Aucun événement pour le moment."
          actionLabel="Publier un événement"
          actionTo="/events/new"
        />
      ) : (
        <ul className="events-list">
          {events.map((ev) => (
            <li key={ev.id}>
              <Card to={`/events/${ev.id}`}>
                <h2 className="event-card-title">{ev.title}</h2>
                <p className="event-card-meta">
                  {ev.place || 'Lieu non précisé'} ·{' '}
                  {ev.event_date ? new Date(ev.event_date).toLocaleDateString('fr-FR') : '—'} ·{' '}
                  {ev.places_remaining ?? ev.places_total ?? 0} places restantes
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
