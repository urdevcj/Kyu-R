
import './config/firebase.js';
import './config/supabase.js';
import './config/redis.js';

import serverApp from './config/server.js';

// Redirect root to client so users who land on the backend URL go to the app
serverApp.get('/', (req, res) => {
  res.redirect(process.env.CLIENT_URL);
});

// Health check endpoint for cron-job.org keep-alive pings
serverApp.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default serverApp;
