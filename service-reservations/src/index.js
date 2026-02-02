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

const mailConfigured = !!(process.env.MAIL_USER && process.env.MAIL_PASS);
console.log(
  mailConfigured
    ? 'Mail: configuré (emails de confirmation activés)'
    : 'Mail: non configuré (MAIL_USER ou MAIL_PASS manquant, pas d\'email de confirmation)'
);

app.use('/reservations', reservationsRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`Service Réservations sur le port ${PORT}`));
