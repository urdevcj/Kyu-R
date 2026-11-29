import './config/firebase.js';
import supabase from './config/supabase.js';
import redis from './config/redis.js';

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

// Readiness check for the dependencies required to serve application requests.
serverApp.get('/ready', async (req, res) => {
  try {
    const [redisResult, databaseResult] = await Promise.all([
      redis.ping(),
      supabase.from('users').select('id').limit(1),
    ]);

    if (redisResult !== 'PONG' || databaseResult.error) {
      return res.status(503).json({ status: 'not_ready' });
    }

    return res.status(200).json({ status: 'ready' });
  } catch {
    return res.status(503).json({ status: 'not_ready' });
  }
});

export default serverApp;
