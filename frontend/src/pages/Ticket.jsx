import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getReservation, getEvent } from '../api';
import Button from '../components/Button';
import Alert from '../components/Alert';

export default function Ticket() {
  const { reservationId } = useParams();
  const [reservation, setReservation] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getReservation(reservationId)
      .then((r) => {
        setReservation(r);
        return getEvent(r.event_id);
      })
      .then(setEvent)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [reservationId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="ticket-page">
        <p>Chargement du billet…</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="ticket-page">
        <Alert variant="error">{error}</Alert>
        <Link to="/reservations">
          <Button variant="ghost">Retour aux réservations</Button>
        </Link>
      </div>
    );
  }
  if (!reservation || !event) return null;

  const dateStr = event.event_date
    ? new Date(event.event_date).toLocaleString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  return (
    <div className="ticket-page">
      <div className="ticket-no-print ticket-actions">
        <Button type="button" onClick={handlePrint}>
          Imprimer / Enregistrer en PDF
        </Button>
        <Link to="/reservations">
          <Button variant="ghost">Retour aux réservations</Button>
        </Link>
      </div>

      <div className="ticket-document">
        <div className="ticket-header">
          <h1 className="ticket-title">Billet d'entrée</h1>
          <p className="ticket-ref">Réf. réservation #{reservation.id}</p>
        </div>

        <div className="ticket-event">
          <h2 className="ticket-event-title">{event.title}</h2>
          <dl className="ticket-details">
            <dt>Date et heure</dt>
            <dd>{dateStr}</dd>
            <dt>Lieu</dt>
            <dd>{event.place || '—'}</dd>
            <dt>Nombre de places</dt>
            <dd>{reservation.nb_places} place{reservation.nb_places > 1 ? 's' : ''}</dd>
            <dt>Statut</dt>
            <dd className="ticket-status">{reservation.status}</dd>
          </dl>
        </div>

        <div className="ticket-barcode">
          <div className="ticket-barcode-label">Code billet</div>
          <div className="ticket-barcode-value">{String(reservation.id).padStart(8, '0')}-{reservation.event_id}-{reservation.nb_places}</div>
          <div className="ticket-barcode-bars" aria-hidden="true">
            {[...Array(20)].map((_, i) => (
              <span key={i} className="ticket-barcode-bar" style={{ height: `${20 + (i * 7) % 40}px` }} />
            ))}
          </div>
        </div>

        <p className="ticket-footer">
          Ce billet est valable pour l'événement indiqué. Présentez-le à l'entrée (version imprimée ou sur écran).
        </p>
      </div>
    </div>
  );
}
