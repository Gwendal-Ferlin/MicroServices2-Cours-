import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Checkout from './pages/Checkout';
import CreateEvent from './pages/CreateEvent';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import MyReservations from './pages/MyReservations';
import Ticket from './pages/Ticket';

function App() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Events />} />
        <Route path="/events/new" element={<CreateEvent />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/events/:id/checkout" element={userId ? <Checkout /> : <Navigate to="/login" />} />
        <Route path="/login" element={token ? <Navigate to="/" /> : <Login />} />
        <Route path="/register" element={token ? <Navigate to="/" /> : <Register />} />
        <Route path="/profile" element={userId ? <Profile /> : <Navigate to="/login" />} />
        <Route path="/reservations" element={userId ? <MyReservations /> : <Navigate to="/login" />} />
        <Route path="/ticket/:reservationId" element={<Ticket />} />
      </Routes>
    </Layout>
  );
}

export default App;
