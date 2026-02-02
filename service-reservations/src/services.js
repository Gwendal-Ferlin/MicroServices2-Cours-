const http = require('http');

function request(method, url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const options = {
      hostname: u.hostname,
      port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: u.pathname + u.search,
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, data: json });
        } catch {
          resolve({ status: res.statusCode, data: {} });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function callPayments(baseUrl, reservationId, amount) {
  try {
    const res = await request(
      'POST',
      `${baseUrl.replace(/\/$/, '')}/payments/simulate`,
      { reservationId, amount }
    );
    return res.status === 200 && res.data && res.data.success === true;
  } catch {
    return false;
  }
}

async function callEventsDecrement(baseUrl, eventId, decrement) {
  try {
    const res = await request(
      'PATCH',
      `${baseUrl.replace(/\/$/, '')}/events/${eventId}/places`,
      { decrement }
    );
    return res.status === 200;
  } catch {
    return false;
  }
}

async function callEventsIncrement(baseUrl, eventId, increment) {
  try {
    const res = await request(
      'PATCH',
      `${baseUrl.replace(/\/$/, '')}/events/${eventId}/places`,
      { increment }
    );
    return res.status === 200;
  } catch {
    return false;
  }
}

async function callUser(baseUrl, userId) {
  const url = `${baseUrl.replace(/\/$/, '')}/users/${userId}`;
  try {
    const res = await request('GET', url);
    if (res.status !== 200) {
      console.warn('[callUser]', res.status, url, res.data);
      return null;
    }
    return res.data;
  } catch (err) {
    console.error('[callUser] erreur', url, err.message);
    return null;
  }
}

async function callEvent(baseUrl, eventId) {
  const url = `${baseUrl.replace(/\/$/, '')}/events/${eventId}`;
  try {
    const res = await request('GET', url);
    if (res.status !== 200) {
      console.warn('[callEvent]', res.status, url, res.data);
      return null;
    }
    return res.data;
  } catch (err) {
    console.error('[callEvent] erreur', url, err.message);
    return null;
  }
}

module.exports = {
  callPayments,
  callEventsDecrement,
  callEventsIncrement,
  callUser,
  callEvent,
};
