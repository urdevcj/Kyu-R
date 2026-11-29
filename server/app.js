import './config/firebase.js';
import './config/supabase.js';
import './config/redis.js';

import serverApp from './config/server.js';

// Redirect root to the configured client URL.
serverApp.get('/', (req, res) => {
  const clientUrl = process.env.CLIENT_URL;
  if (!clientUrl) {
    return res.status(503).json({ message: 'CLIENT_URL is not configured.' });
  }
  return res.redirect(clientUrl);
});

// Liveness check for process monitoring and keep-alive pings.
serverApp.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default serverApp;
