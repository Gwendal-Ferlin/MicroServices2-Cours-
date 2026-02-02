const express = require('express');
const { pool } = require('../db');

const router = express.Router();

function rowToEvent(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    event_date: row.event_date,
    place: row.place,
    places_total: parseInt(row.places_total, 10),
    places_remaining: parseInt(row.places_remaining, 10),
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM events ORDER BY event_date ASC'
    );
    res.json(result.rows.map(rowToEvent));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [
      req.params.id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }
    res.json(rowToEvent(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      event_date,
      place,
      places_total,
    } = req.body;
    if (!title || !event_date || places_total == null) {
      return res.status(400).json({
        error: 'title, event_date et places_total requis',
      });
    }
    const total = Math.max(0, parseInt(places_total, 10));
    const result = await pool.query(
      `INSERT INTO events (title, description, event_date, place, places_total, places_remaining, status)
       VALUES ($1, $2, $3, $4, $5, $5, 'scheduled')
       RETURNING *`,
      [title, description || null, event_date, place || null, total]
    );
    res.status(201).json(rowToEvent(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { title, description, event_date, place, places_total, status } =
      req.body;
    const id = req.params.id;

    const current = await pool.query('SELECT * FROM events WHERE id = $1', [
      id,
    ]);
    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }
    const row = current.rows[0];

    const newTitle = title !== undefined ? title : row.title;
    const newDesc = description !== undefined ? description : row.description;
    const newDate = event_date !== undefined ? event_date : row.event_date;
    const newPlace = place !== undefined ? place : row.place;
    const newStatus = status !== undefined ? status : row.status;
    let newTotal = row.places_total;
    let newRemaining = row.places_remaining;

    if (places_total !== undefined) {
      const total = Math.max(0, parseInt(places_total, 10));
      const diff = total - row.places_total;
      newTotal = total;
      newRemaining = Math.max(0, row.places_remaining + diff);
    }

    const result = await pool.query(
      `UPDATE events SET title = $1, description = $2, event_date = $3, place = $4,
       places_total = $5, places_remaining = $6, status = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8 RETURNING *`,
      [newTitle, newDesc, newDate, newPlace, newTotal, newRemaining, newStatus, id]
    );
    res.json(rowToEvent(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/places', async (req, res) => {
  try {
    const { decrement, increment } = req.body;
    const id = req.params.id;
    if (decrement != null && decrement > 0) {
      const result = await pool.query(
        `UPDATE events SET places_remaining = places_remaining - $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND places_remaining >= $1 RETURNING *`,
        [decrement, id]
      );
      if (result.rows.length === 0) {
        return res.status(400).json({
          error: 'Événement non trouvé ou places insuffisantes',
        });
      }
      return res.json(rowToEvent(result.rows[0]));
    }
    if (increment != null && increment > 0) {
      const result = await pool.query(
        `UPDATE events SET places_remaining = LEAST(places_total, places_remaining + $1), updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 RETURNING *`,
        [increment, id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Événement non trouvé' });
      }
      return res.json(rowToEvent(result.rows[0]));
    }
    res.status(400).json({ error: 'decrement ou increment (nombre positif) requis' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM events WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
