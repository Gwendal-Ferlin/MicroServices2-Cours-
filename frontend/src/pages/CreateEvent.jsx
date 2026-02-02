import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createEvent } from '../api';
import PageTitle from '../components/PageTitle';
import Card from '../components/Card';
import Input from '../components/Input';
import Alert from '../components/Alert';
import Button from '../components/Button';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [event_date, setEvent_date] = useState('');
  const [place, setPlace] = useState('');
  const [places_total, setPlaces_total] = useState(10);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    createEvent({ title, description, event_date, place, places_total })
      .then((ev) => navigate(`/events/${ev.id}`))
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  };

  return (
    <div>
      <PageTitle title="Publier un événement" subtitle="Créez un nouvel événement et partagez-le." />
      <Card className="form-card">
        <form onSubmit={handleSubmit}>
          <Input
            label="Titre *"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Description"
            textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
          <Input
            label="Date *"
            type="datetime-local"
            value={event_date}
            onChange={(e) => setEvent_date(e.target.value)}
            required
          />
          <Input
            label="Lieu"
            type="text"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          />
          <Input
            label="Nombre de places *"
            type="number"
            min={1}
            value={places_total}
            onChange={(e) => setPlaces_total(parseInt(e.target.value, 10) || 0)}
            required
          />
          {error && <Alert variant="error">{error}</Alert>}
          <div className="form-actions">
            <Button type="submit" disabled={loading}>
              {loading ? 'Création…' : 'Publier'}
            </Button>
            <Link to="/">
              <Button type="button" variant="ghost">
                Annuler
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
