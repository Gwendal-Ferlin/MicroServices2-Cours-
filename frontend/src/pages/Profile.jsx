import { useState, useEffect } from 'react';
import { getUser, updateUser } from '../api';
import PageTitle from '../components/PageTitle';
import Card from '../components/Card';
import Input from '../components/Input';
import Alert from '../components/Alert';
import Button from '../components/Button';

export default function Profile() {
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getUser(userId, token)
      .then((u) => {
        setUser(u);
        setName(u.name || '');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [userId, token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    updateUser(userId, token, { name })
      .then((u) => {
        setUser(u);
        setSuccess(true);
      })
      .catch((e) => setError(e.message))
      .finally(() => setSaving(false));
  };

  if (loading) {
    return (
      <div>
        <PageTitle title="Mon profil" />
        <div className="skeleton skeleton-card" style={{ height: 120 }} />
      </div>
    );
  }
  if (error && !user) {
    return (
      <div>
        <PageTitle title="Mon profil" />
        <Alert variant="error">{error}</Alert>
      </div>
    );
  }
  if (!user) return null;

  return (
    <div>
      <PageTitle title="Mon profil" subtitle="Gérez vos informations personnelles." />
      <Card className="form-card">
        <p className="event-detail-row">
          <span className="event-detail-label">Email :</span>
          {user.email}
        </p>
        <form onSubmit={handleSubmit} className="profile-form">
          <Input
            label="Nom"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">Profil mis à jour.</Alert>}
          <div className="form-actions">
            <Button type="submit" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
