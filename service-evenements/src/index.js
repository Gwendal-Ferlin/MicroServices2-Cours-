const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');
const eventsRoutes = require('./routes/events');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors({ origin: true }));
app.use(express.json());

initDb()
  .then(() => console.log('PostgreSQL (events) initialisé'))
  .catch((err) => console.error('Erreur init DB:', err));

app.use('/events', eventsRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`Service Événements sur le port ${PORT}`));
