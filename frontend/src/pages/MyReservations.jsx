import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getReservationsByUser, getEvent, updateReservation, cancelReservation } from '../api';
import PageTitle from '../components/PageTitle';
import Card from '../components/Card';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';

export default function MyReservations() {
  const userId = localStorage.getItem('userId');
  const [reservations, setReservations] = useState([]);
  const [events, setEvents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editPlaces, setEditPlaces] = useState(1);
  const [saving, setSaving] = useState(false);

  const load = () => {
    getReservationsByUser(userId)
      .then((list) => {
        setReservations(list);
        return list;
      })
      .then((list) => {
        const ids = [...new Set(list.map((r) => r.event_id))];
        Promise.all(ids.map((id) => getEvent(id).catch(() => null))).then((results) => {
          const map = {};
          results.forEach((ev, i) => {
            if (ev) map[ids[i]] = ev;
          });
          setEvents(map);
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [userId]);

  const handleCancel = (id) => {
    if (!window.confirm('Annuler cette réservation ?')) return;
    cancelReservation(id)
      .then(() => {
        setEditingId(null);
        load();
      })
      .catch((e) => setError(e.message));
  };

  const startEdit = (r) => {
    setEditingId(r.id);
    setEditPlaces(r.nb_places);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (r) => {
    if (editPlaces === r.nb_places) {
      setEditingId(null);
      return;
    }
    setSaving(true);
    setError(null);
    updateReservation(r.id, { nbPlaces: editPlaces })
      .then(() => {
        setEditingId(null);
        load();
      })
      .catch((e) => setError(e.message))
      .finally(() => setSaving(false));
  };

  const getMaxPlaces = (r) => {
    const ev = events[r.event_id];
    if (!ev) return r.nb_places;
    const remaining = ev.places_remaining ?? ev.places_total ?? 0;
    return remaining + r.nb_places;
  };

  if (loading) {
    return (
      <div>
        <PageTitle title="Mes réservations" subtitle="Vos réservations en cours." />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageTitle title="Mes réservations" />
        <Alert variant="error">{error}</Alert>
      </div>
    );
  }

  return (
    <div>
      <PageTitle title="Mes réservations" subtitle="Gérez vos réservations, modifiez-les ou téléchargez vos billets." />
      {reservations.length === 0 ? (
        <EmptyState
          message="Aucune réservation."
          actionLabel="Voir les événements"
          actionTo="/"
        />
      ) : (
        <ul className="reservations-list">
          {reservations.map((r) => (
            <li key={r.id}>
              <Card>
                <div className="reservation-card-inner">
                  <div>
                    <h2 className="reservation-card-title">
                      <Link to={`/events/${r.event_id}`}>
                        {events[r.event_id]?.title || `Événement #${r.event_id}`}
                      </Link>
                    </h2>
                    <p className="reservation-card-meta">
                      {r.nb_places} place(s) · Statut : <strong>{r.status}</strong>
                      {events[r.event_id]?.event_date && (
                        <> · {new Date(events[r.event_id].event_date).toLocaleString('fr-FR')}</>
                      )}
                    </p>
                  </div>
                </div>

                {r.status === 'confirmed' && editingId !== r.id && (
                  <div className="reservation-card-actions">
                    <Link to={`/ticket/${r.id}`} target="_blank" rel="noopener noreferrer">
                      <Button type="button" variant="secondary">
                        Télécharger le billet
                      </Button>
                    </Link>
                    <Button type="button" variant="ghost" onClick={() => startEdit(r)}>
                      Modifier
                    </Button>
                    <Button type="button" variant="danger" onClick={() => handleCancel(r.id)}>
                      Annuler la réservation
                    </Button>
                  </div>
                )}

                {editingId === r.id && (
                  <div className="reservation-edit-form">
                    <Input
                      label="Nombre de places"
                      type="number"
                      min={1}
                      max={getMaxPlaces(r)}
                      value={editPlaces}
                      onChange={(e) => setEditPlaces(parseInt(e.target.value, 10) || 1)}
                    />
                    <Button
                      type="button"
                      disabled={saving || editPlaces === r.nb_places}
                      onClick={() => handleSaveEdit(r)}
                    >
                      {saving ? 'Enregistrement…' : 'Enregistrer'}
                    </Button>
                    <Button type="button" variant="ghost" onClick={cancelEdit}>
                      Annuler
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
