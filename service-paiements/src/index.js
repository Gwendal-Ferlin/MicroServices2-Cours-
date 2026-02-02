const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3004;

app.use(cors({ origin: true }));
app.use(express.json());

// Mock : simule un paiement (toujours accepté, ou refus si amount <= 0)
app.post('/payments/simulate', (req, res) => {
  const { reservationId, amount } = req.body || {};
  const amt = typeof amount === 'number' ? amount : parseFloat(amount);
  const success = amt > 0;
  res.json({ success, reservationId: reservationId || null });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`Service Paiements (mock) sur le port ${PORT}`));
