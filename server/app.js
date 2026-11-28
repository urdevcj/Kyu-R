
import './config/firebase.js';
import './config/supabase.js';
import './config/redis.js';

import cors from 'cors';
import serverApp from './config/server.js';

const allowedOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.CORS_ORIGINS || '').split(','),
  'http://localhost:3000',
]
  .filter(Boolean)
  .map((origin) => {
    try {
      return new URL(origin.trim()).origin;
    } catch {
      return null;
    }
  })
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Accept',
    'X-Requested-With',
  ],
  credentials: true,
  optionsSuccessStatus: 204,
};

serverApp.use(cors(corsOptions));

// Redirect root to client so users who land on the backend URL go to the app
serverApp.get('/', (req, res) => {
  res.redirect(process.env.CLIENT_URL);
});

// Health check endpoint for cron-job.org keep-alive pings
serverApp.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default serverApp;
