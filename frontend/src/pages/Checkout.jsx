import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { getEvent, createReservation } from '../api';
import Card from '../components/Card';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Input from '../components/Input';

const STEPS = [
  { id: 1, label: 'Récapitulatif' },
  { id: 2, label: 'Paiement' },
  { id: 3, label: 'Confirmation' },
];

const PRICE_PER_PLACE = 10;

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const userId = localStorage.getItem('userId');

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(1);
  const [nbPlaces, setNbPlaces] = useState(location.state?.nbPlaces ?? 1);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reserveError, setReserveError] = useState(null);

  useEffect(() => {
    if (!userId) {
      navigate('/login', { replace: true });
      return;
    }
    getEvent(id)
      .then(setEvent)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, userId, navigate]);

  const formatCardNumber = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const handlePay = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setReserveError(null);
    createReservation(userId, parseInt(id, 10), nbPlaces)
      .then(() => setStep(3))
      .catch((e) => {
        setReserveError(e.message);
        setSubmitting(false);
      });
  };

  if (!userId) return null;
  if (loading) {
    return (
      <div className="tunnel-page">
        <div className="skeleton skeleton-card" style={{ height: 280 }} />
      </div>
    );
  }
  if (error) {
    return (
      <div className="tunnel-page">
        <Alert variant="error">{error}</Alert>
        <Link to={`/events/${id}`}>
          <Button variant="ghost">Retour à l'événement</Button>
        </Link>
      </div>
    );
  }
  if (!event) return null;

  const remaining = event.places_remaining ?? event.places_total ?? 0;
  const canReserve = remaining > 0;
  const total = nbPlaces * PRICE_PER_PLACE;

  return (
    <div className="tunnel-page">
      <div className="tunnel-stepper">
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            className={`tunnel-step ${step >= s.id ? 'tunnel-step-active' : ''} ${step > s.id ? 'tunnel-step-done' : ''}`}
          >
            <span className="tunnel-step-num">{step > s.id ? '✓' : s.id}</span>
            <span className="tunnel-step-label">{s.label}</span>
            {i < STEPS.length - 1 && <span className="tunnel-step-line" />}
          </div>
        ))}
      </div>

      <div className="tunnel-content">
        {step === 1 && (
          <Card className="tunnel-card">
            <h1 className="page-title">Récapitulatif</h1>
            <p className="page-subtitle">Vérifiez les informations avant de payer.</p>

            <div className="tunnel-recap">
              <h2 className="tunnel-recap-title">{event.title}</h2>
              <p className="event-detail-row">
                <span className="event-detail-label">Lieu :</span>
                {event.place || '—'}
              </p>
              <p className="event-detail-row">
                <span className="event-detail-label">Date :</span>
                {event.event_date ? new Date(event.event_date).toLocaleString('fr-FR') : '—'}
              </p>
            </div>

            <div className="tunnel-recap-form">
              <Input
                label="Nombre de places"
                type="number"
                min={1}
                max={remaining}
                value={nbPlaces}
                onChange={(e) => setNbPlaces(Math.max(1, Math.min(remaining, parseInt(e.target.value, 10) || 1)))}
              />
              <div className="tunnel-total">
                <span className="tunnel-total-label">Total</span>
                <span className="tunnel-total-value">{nbPlaces} place{nbPlaces > 1 ? 's' : ''} × {PRICE_PER_PLACE} € = <strong>{total} €</strong></span>
              </div>
            </div>

            <div className="tunnel-actions">
              <Link to={`/events/${id}`}>
                <Button type="button" variant="ghost">Retour</Button>
              </Link>
              <Button
                type="button"
                onClick={() => setStep(2)}
                disabled={!canReserve}
              >
                Continuer vers le paiement
              </Button>
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card className="tunnel-card">
            <h1 className="page-title">Paiement</h1>
            <p className="page-subtitle">
              {event.title} — {nbPlaces} place{nbPlaces > 1 ? 's' : ''} · {total} €
            </p>

            <div className="payment-form-block">
              <h3 className="payment-form-title">Carte bancaire</h3>
              <form onSubmit={handlePay}>
                <Input
                  label="Numéro de carte"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  maxLength={19}
                />
                <div className="payment-form-row">
                  <Input
                    label="Date d'expiration (MM/AA)"
                    type="text"
                    placeholder="12/28"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    maxLength={5}
                  />
                  <Input
                    label="CVV"
                    type="text"
                    placeholder="123"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    maxLength={4}
                  />
                </div>
                <Input
                  label="Titulaire de la carte"
                  type="text"
                  placeholder="Jean Dupont"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
                {reserveError && <Alert variant="error">{reserveError}</Alert>}
                <div className="tunnel-actions">
                  <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                    Retour
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Paiement en cours…' : `Payer ${total} €`}
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        )}

        {step === 3 && (
          <Card className="tunnel-card tunnel-confirmation">
            <div className="tunnel-confirmation-icon">✓</div>
            <h1 className="page-title">Réservation confirmée</h1>
            <p className="page-subtitle">
              Votre réservation pour « {event.title} » ({nbPlaces} place{nbPlaces > 1 ? 's' : ''}) a bien été enregistrée.
            </p>
            <div className="tunnel-actions tunnel-actions-center">
              <Link to="/reservations">
                <Button>Voir mes réservations</Button>
              </Link>
              <Link to="/">
                <Button variant="ghost">Retour aux événements</Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
