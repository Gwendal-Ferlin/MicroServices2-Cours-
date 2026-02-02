const nodemailer = require('nodemailer');

const MAIL_USER = process.env.MAIL_USER;
const MAIL_PASS = process.env.MAIL_PASS;
const MAIL_FROM = process.env.MAIL_FROM || MAIL_USER;
const MAIL_PORT = parseInt(process.env.MAIL_PORT || '465', 10);

function getTransport() {
  if (!MAIL_USER || !MAIL_PASS) {
    return null;
  }
  const useSSL = MAIL_PORT === 465;
  const options = {
    host: 'smtp.gmail.com',
    port: MAIL_PORT,
    secure: useSSL,
    auth: {
      user: MAIL_USER,
      pass: MAIL_PASS,
    },
    connectionTimeout: 10000,
  };
  if (!useSSL) {
    options.requireTLS = true;
  }
  return nodemailer.createTransport(options);
}

/**
 * Envoie un email de confirmation de réservation.
 * No-op si MAIL_USER ou MAIL_PASS est absent (log + return sans erreur).
 *
 * @param {Object} opts
 * @param {string} opts.to - Email du destinataire
 * @param {string} [opts.userName] - Nom de l'utilisateur
 * @param {string} opts.eventTitle - Titre de l'événement
 * @param {string} [opts.eventDate] - Date de l'événement
 * @param {string} [opts.eventPlace] - Lieu de l'événement
 * @param {number} opts.nbPlaces - Nombre de places réservées
 * @param {string|number} opts.reservationId - ID de la réservation
 */
async function sendConfirmationEmail({
  to,
  userName,
  eventTitle,
  eventDate,
  eventPlace,
  nbPlaces,
  reservationId,
}) {
  const transport = getTransport();
  if (!transport) {
    console.warn('[Mail] MAIL_USER ou MAIL_PASS manquant, email non envoyé');
    return;
  }

  console.log('[Mail] Envoi en cours vers', to, '–', eventTitle);
  const subject = `Confirmation de réservation – ${eventTitle}`;
  const dateFormatted = eventDate
    ? new Date(eventDate).toLocaleString('fr-FR', {
        dateStyle: 'long',
        timeStyle: 'short',
      })
    : '—';
  const text = [
    `Bonjour${userName ? ` ${userName}` : ''},`,
    '',
    'Votre réservation a bien été confirmée.',
    '',
    'Détails :',
    `- Événement : ${eventTitle}`,
    `- Date : ${dateFormatted}`,
    `- Lieu : ${eventPlace || '—'}`,
    `- Nombre de places : ${nbPlaces}`,
    `- Référence réservation : ${reservationId}`,
    '',
    'Merci et à bientôt !',
  ].join('\n');

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: sans-serif; line-height: 1.5;">
  <p>Bonjour${userName ? ` ${userName}` : ''},</p>
  <p>Votre réservation a bien été confirmée.</p>
  <table style="border-collapse: collapse;">
    <tr><td style="padding: 4px 8px 4px 0;"><strong>Événement</strong></td><td>${eventTitle}</td></tr>
    <tr><td style="padding: 4px 8px 4px 0;"><strong>Date</strong></td><td>${dateFormatted}</td></tr>
    <tr><td style="padding: 4px 8px 4px 0;"><strong>Lieu</strong></td><td>${eventPlace || '—'}</td></tr>
    <tr><td style="padding: 4px 8px 4px 0;"><strong>Places</strong></td><td>${nbPlaces}</td></tr>
    <tr><td style="padding: 4px 8px 4px 0;"><strong>Référence</strong></td><td>${reservationId}</td></tr>
  </table>
  <p>Merci et à bientôt !</p>
</body>
</html>
`.trim();

  const info = await transport.sendMail({
    from: MAIL_FROM || MAIL_USER,
    to,
    subject,
    text,
    html,
  });
  console.log('[Mail] SMTP OK', info.messageId);
}

module.exports = {
  sendConfirmationEmail,
};
