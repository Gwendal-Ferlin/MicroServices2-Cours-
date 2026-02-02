const USERS = import.meta.env.VITE_USERS_API || 'http://localhost:3001';
const EVENTS = import.meta.env.VITE_EVENTS_API || 'http://localhost:3002';
const RESERVATIONS = import.meta.env.VITE_RESERVATIONS_API || 'http://localhost:3003';

export async function register(email, password, name) {
  const res = await fetch(`${USERS}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name: name || '' }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur inscription');
  return data;
}

export async function login(email, password) {
  const res = await fetch(`${USERS}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur connexion');
  return data;
}

export async function getUser(id, token) {
  const res = await fetch(`${USERS}/users/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur profil');
  return data;
}

export async function updateUser(id, token, { name }) {
  const res = await fetch(`${USERS}/users/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur mise à jour');
  return data;
}

export async function getEvents() {
  const res = await fetch(`${EVENTS}/events`);
  const data = await res.json();
  if (!res.ok) throw new Error(Array.isArray(data) ? 'Erreur' : (data.error || 'Erreur événements'));
  return Array.isArray(data) ? data : [];
}

export async function getEvent(id) {
  const res = await fetch(`${EVENTS}/events/${id}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Événement non trouvé');
  return data;
}

export async function createEvent({ title, description, event_date, place, places_total }) {
  const res = await fetch(`${EVENTS}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description, event_date, place, places_total: places_total || 0 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur création événement');
  return data;
}

export async function createReservation(userId, eventId, nbPlaces) {
  const res = await fetch(`${RESERVATIONS}/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, eventId, nbPlaces: nbPlaces || 1 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur réservation');
  return data;
}

export async function getReservationsByUser(userId) {
  const res = await fetch(`${RESERVATIONS}/reservations?userId=${encodeURIComponent(userId)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur réservations');
  return Array.isArray(data) ? data : [];
}

export async function getReservation(id) {
  const res = await fetch(`${RESERVATIONS}/reservations/${id}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Réservation non trouvée');
  return data;
}

export async function updateReservation(id, { nbPlaces }) {
  const res = await fetch(`${RESERVATIONS}/reservations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nbPlaces }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur modification');
  return data;
}

export async function cancelReservation(id) {
  const res = await fetch(`${RESERVATIONS}/reservations/${id}/cancel`, {
    method: 'PATCH',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Erreur annulation');
  return data;
}
