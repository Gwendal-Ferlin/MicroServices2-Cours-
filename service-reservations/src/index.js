const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const reservationsRoutes = require('./routes/reservations');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(cors({ origin: true }));
app.use(express.json());

initDb()
  .then(() => console.log('PostgreSQL (reservations) initialisé'))
  .catch((err) => console.error('Erreur init DB:', err));

app.use('/reservations', reservationsRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`Service Réservations sur le port ${PORT}`));
