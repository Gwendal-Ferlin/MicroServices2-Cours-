import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../api';
import PageTitle from '../components/PageTitle';
import Card from '../components/Card';
import Input from '../components/Input';
import Alert from '../components/Alert';
import Button from '../components/Button';

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    register(email, password, name)
      .then((data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.user.id);
        localStorage.setItem('userEmail', data.user.email);
        navigate('/');
        window.location.reload();
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  };

  return (
    <div>
      <PageTitle title="Inscription" subtitle="Créez un compte pour réserver des événements." />
      <div className="auth-form-wrapper">
        <Card>
          <form onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Mot de passe"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Nom (optionnel)"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {error && <Alert variant="error">{error}</Alert>}
            <div className="form-actions form-actions-single">
              <Button type="submit" disabled={loading}>
                {loading ? 'Inscription…' : "S'inscrire"}
              </Button>
            </div>
          </form>
        </Card>
        <p className="auth-form-link">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
