import { Link, useNavigate } from 'react-router-dom';
import Button from './components/Button';

export default function Layout({ children }) {
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    navigate('/');
    window.location.reload();
  };

  return (
    <>
      <header className="layout-header">
        <div className="layout-header-inner">
          <nav className="layout-nav">
            <Link to="/">Événements</Link>
            <Link to="/events/new">Publier un événement</Link>
          </nav>
          <div className="layout-nav layout-nav-right">
            {token ? (
              <>
                <Link to="/reservations">Mes réservations</Link>
                <Link to="/profile">Profil</Link>
                <Button type="button" variant="ghost" onClick={logout}>
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">Connexion</Link>
                <Link to="/register">Inscription</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="layout-main">{children}</main>
    </>
  );
}
