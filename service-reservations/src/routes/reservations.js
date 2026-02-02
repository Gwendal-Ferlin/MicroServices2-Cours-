const express = require('express');
const { pool } = require('../db');
const { callPayments, callEventsDecrement, callEventsIncrement, callUser, callEvent } = require('../services');
const { sendConfirmationEmail } = require('../mail');

const router = express.Router();

function rowToReservation(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    event_id: parseInt(row.event_id, 10),
    nb_places: parseInt(row.nb_places, 10),
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

router.get('/', async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) {
      return res.status(400).json({ error: 'userId requis en query' });
    }
    const result = await pool.query(
      'SELECT * FROM reservations WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    res.json(result.rows.map(rowToReservation));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM reservations WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Réservation non trouvée' });
    }
    res.json(rowToReservation(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { userId, eventId, nbPlaces } = req.body;
    if (!userId || !eventId || nbPlaces == null) {
      return res.status(400).json({
        error: 'userId, eventId et nbPlaces requis',
      });
    }
    const nb = Math.max(1, parseInt(nbPlaces, 10));

    const insertResult = await pool.query(
      `INSERT INTO reservations (user_id, event_id, nb_places, status)
       VALUES ($1, $2, $3, 'pending') RETURNING *`,
      [userId, eventId, nb]
    );
    const reservation = insertResult.rows[0];

    const paymentUrl = process.env.PAYMENTS_SERVICE_URL || 'http://localhost:3004';
    const paymentOk = await callPayments(paymentUrl, reservation.id, nb * 10);

    if (!paymentOk) {
      await pool.query(
        'UPDATE reservations SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['cancelled', reservation.id]
      );
      return res.status(402).json({
        error: 'Paiement refusé',
        reservation_id: reservation.id,
        status: 'cancelled',
      });
    }

    const eventsUrl = process.env.EVENTS_SERVICE_URL || 'http://localhost:3002';
    const decrementOk = await callEventsDecrement(eventsUrl, eventId, nb);
    if (!decrementOk) {
      await pool.query(
        'UPDATE reservations SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        ['cancelled', reservation.id]
      );
      return res.status(400).json({
        error: 'Places insuffisantes ou événement indisponible',
        reservation_id: reservation.id,
        status: 'cancelled',
      });
    }

    await pool.query(
      'UPDATE reservations SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['confirmed', reservation.id]
    );
    const updated = await pool.query('SELECT * FROM reservations WHERE id = $1', [
      reservation.id,
    ]);

    const usersUrl = process.env.USERS_SERVICE_URL || 'http://localhost:3001';
    const [user, event] = await Promise.all([
      callUser(usersUrl, userId),
      callEvent(eventsUrl, eventId),
    ]);

    console.log('[Email] Réservation confirmée', {
      reservationId: reservation.id,
      userId,
      userEmail: user?.email ?? null,
      eventTitle: event?.title ?? null,
      usersUrl,
    });
    if (!user) {
      console.error('[Email] Utilisateur non récupéré (service Utilisateurs)', { userId, usersUrl });
    } else if (!user.email) {
      console.error('[Email] Utilisateur sans email', { userId });
    }
    if (!event) {
      console.warn('[Email] Événement non récupéré (service Événements)', { eventId });
    }

    if (user?.email) {
      console.log('[Email] Envoi confirmation vers', user.email);
      sendConfirmationEmail({
        to: user.email,
        userName: user.name,
        eventTitle: event?.title ?? 'Événement',
        eventDate: event?.event_date,
        eventPlace: event?.place,
        nbPlaces: nb,
        reservationId: reservation.id,
      })
        .then(() => console.log('[Email] Envoyé avec succès à', user.email))
        .catch((err) => console.error('[Email] Échec envoi:', err.message, err));
    } else {
      console.warn('[Email] Pas d\'email envoyé (pas d\'email utilisateur)');
    }

    res.status(201).json(rowToReservation(updated.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { nbPlaces: newNbRaw } = req.body;
    const result = await pool.query(
      'SELECT * FROM reservations WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Réservation non trouvée' });
    }
    const row = result.rows[0];
    if (row.status !== 'confirmed') {
      return res.status(400).json({
        error: 'Seule une réservation confirmée peut être modifiée',
      });
    }
    const currentNb = parseInt(row.nb_places, 10);
    const newNb = Math.max(1, parseInt(newNbRaw, 10) || currentNb);
    if (newNb === currentNb) {
      return res.json(rowToReservation(row));
    }

    const eventsUrl = process.env.EVENTS_SERVICE_URL || 'http://localhost:3002';
    if (newNb > currentNb) {
      const decrementOk = await callEventsDecrement(eventsUrl, row.event_id, newNb - currentNb);
      if (!decrementOk) {
        return res.status(400).json({
          error: 'Places insuffisantes pour cette modification',
        });
      }
    } else {
      await callEventsIncrement(eventsUrl, row.event_id, currentNb - newNb);
    }

    await pool.query(
      'UPDATE reservations SET nb_places = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newNb, id]
    );
    const updated = await pool.query('SELECT * FROM reservations WHERE id = $1', [id]);
    res.json(rowToReservation(updated.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/cancel', async (req, res) => {
  try {
    const id = req.params.id;
    const result = await pool.query(
      'SELECT * FROM reservations WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Réservation non trouvée' });
    }
    const row = result.rows[0];
    if (row.status !== 'confirmed') {
      return res.status(400).json({
        error: 'Seule une réservation confirmée peut être annulée',
      });
    }

    const eventsUrl = process.env.EVENTS_SERVICE_URL || 'http://localhost:3002';
    await callEventsIncrement(eventsUrl, row.event_id, row.nb_places);

    await pool.query(
      'UPDATE reservations SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['cancelled', id]
    );
    const updated = await pool.query('SELECT * FROM reservations WHERE id = $1', [
      id,
    ]);
    res.json(rowToReservation(updated.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
