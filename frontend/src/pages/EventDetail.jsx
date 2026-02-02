import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getEvent } from '../api';
import Card from '../components/Card';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Input from '../components/Input';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [nbPlaces, setNbPlaces] = useState(1);

  useEffect(() => {
    getEvent(id)
      .then(setEvent)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const userId = localStorage.getItem('userId');
  const goToCheckout = () => {
    if (!userId) {
      navigate('/login');
      return;
    }
    navigate(`/events/${id}/checkout`, { state: { nbPlaces } });
  };

  if (loading) {
    return (
      <div>
        <div className="skeleton skeleton-card" style={{ height: 200 }} />
      </div>
    );
  }
  if (error) {
    return <Alert variant="error">{error}</Alert>;
  }
  if (!event) return null;

  const remaining = event.places_remaining ?? event.places_total ?? 0;
  const canReserve = remaining > 0;

  return (
    <div>
      <Card className="event-detail-card">
        <h1 className="page-title">{event.title}</h1>
        <p className="event-detail-row">
          <span className="event-detail-label">Lieu :</span>
          {event.place || '—'}
        </p>
        <p className="event-detail-row">
          <span className="event-detail-label">Date :</span>
          {event.event_date ? new Date(event.event_date).toLocaleString('fr-FR') : '—'}
        </p>
        <p className="event-detail-row">
          <span className="event-detail-label">Description :</span>
          {event.description || '—'}
        </p>
        <p className="event-detail-row">
          <span className="event-detail-label">Places restantes :</span>
          <span className="event-detail-badge">{remaining}</span>
        </p>

        {canReserve && userId && (
          <div className="event-detail-form">
            <Input
              label="Nombre de places"
              type="number"
              min={1}
              max={remaining}
              value={nbPlaces}
              onChange={(e) => setNbPlaces(parseInt(e.target.value, 10) || 1)}
            />
            <div className="event-detail-form-actions">
              <Button type="button" onClick={goToCheckout}>
                Réserver — passer au paiement
              </Button>
            </div>
          </div>
        )}
        {canReserve && !userId && (
          <div className="event-detail-login-cta">
            <p style={{ margin: '0 0 var(--space-3) 0' }}>
              Connectez-vous pour réserver une place.
            </p>
            <Link to="/login">
              <Button variant="secondary">Se connecter</Button>
            </Link>
          </div>
        )}
        {!canReserve && (
          <p className="event-detail-complete">Complet.</p>
        )}
      </Card>
    </div>
  );
}
