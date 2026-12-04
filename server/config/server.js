import express          from 'express';
import cors             from 'cors';
import helmet           from 'helmet';
import { preAuthLimiter } from '../middleware/rateLimiter.js';
import { consumeRateLimits, getRequestIp } from '../utils/distributedRateLimit.js';
import { identifyRateLimitUser } from '../middleware/authenticate.js';
import { verifyAppCheck } from '../middleware/appCheck.js';
import { errorHandler }   from '../middleware/errorHandler.js';
import authRoutes        from '../routes/auth.routes.js';
import userRoutes        from '../routes/user.routes.js';
import quizRoutes        from '../routes/quiz.routes.js';
import subjectRoutes     from '../routes/subject.routes.js';
import languageRoutes    from '../routes/language.routes.js';
import roomRoutes        from '../routes/room.routes.js';
import resultRoutes      from '../routes/result.routes.js';
import reviewRoutes      from '../routes/review.routes.js';
import performanceRoutes from '../routes/performance.routes.js';
import adminRoutes       from '../routes/admin.routes.js';
import reportRoutes      from '../routes/report.routes.js';
import announcementRoutes from '../routes/announcement.routes.js';
import notificationRoutes from '../routes/notification.routes.js';
import researcherRoutes from '../routes/researcher.routes.js';
import lanRoutes from '../routes/lan.routes.js';

const app = express();
const lanRequestWindows = new Map();

function applyLanRequestLimit(req, res, next) {
  const now = Date.now();
  const identity = req.rateLimitUserId ? `user:${req.rateLimitUserId}` : `ip:${getRequestIp(req)}`;
  const key = `${identity}:${req.method}`;
  const windowMs = 60_000;
  const limit = 60;
  let state = lanRequestWindows.get(key);
  if (!state || now - state.startedAt >= windowMs) {
    state = { startedAt: now, count: 0 };
    lanRequestWindows.set(key, state);
  }
  state.count += 1;
  if (lanRequestWindows.size > 5000) {
    for (const [entryKey, entry] of lanRequestWindows) {
      if (now - entry.startedAt >= windowMs) lanRequestWindows.delete(entryKey);
    }
  }
  res.setHeader('RateLimit-Limit', String(limit));
  res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - state.count)));
  if (state.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((state.startedAt + windowMs - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    return res.status(429).json({ code: 'RATE_LIMITED', message: 'Too many LAN authorization or result requests. Please wait before trying again.', retryAfter });
  }
  return next();
}

// Render terminates the public connection at one trusted reverse-proxy hop.
app.set('trust proxy', 1);

const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.CLIENT_ORIGIN,
  ...(process.env.CORS_ORIGINS || '').split(','),
  'http://localhost:3000',
]
  .filter(Boolean)
  .map((value) => {
    try {
      return new URL(value.trim()).origin;
    } catch {
      return null;
    }
  })
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'X-Firebase-AppCheck'],
  credentials: true,
  optionsSuccessStatus: 204,
}));
app.use((req, res, next) => req.path.startsWith('/api/lan/') ? next() : preAuthLimiter(req, res, next));
app.use(verifyAppCheck);
app.use(identifyRateLimitUser);
app.use(async (req, res, next) => {
  if (req.method === 'OPTIONS' || req.path === '/health' || req.path === '/ready') {
    return next();
  }

  if (req.path.startsWith('/api/lan/')) return applyLanRequestLimit(req, res, next);

  const identity = req.rateLimitUserId
    ? `user:${req.rateLimitUserId}`
    : `ip:${getRequestIp(req)}`;
  const policies = [{
    name: 'general',
    key: `http:general:${identity}`,
    limit: 200,
    windowSeconds: 300,
  }];

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    policies.push({
      name: 'mutations',
      key: `http:mutations:${identity}`,
      limit: 60,
      windowSeconds: 60,
    });
  }

  if (
    (req.method === 'POST' && req.path === '/api/auth/register') ||
    (req.method === 'DELETE' && req.path === '/api/auth/me')
  ) {
    policies.push({
      name: 'authentication',
      key: `http:authentication:ip:${getRequestIp(req)}`,
      limit: 60,
      windowSeconds: 900,
    });
  }

  try {
    const results = await consumeRateLimits(policies);
    const general = results[0];
    res.setHeader('RateLimit-Limit', String(general.limit));
    res.setHeader('RateLimit-Remaining', String(Math.max(0, general.limit - general.count)));

    const blocked = results.find(result => !result.allowed);
    if (blocked) {
      res.setHeader('RateLimit-Reset', String(blocked.retryAfter));
      res.setHeader('Retry-After', String(blocked.retryAfter));
      return res.status(429).json({
        code: 'RATE_LIMITED',
        message: blocked.name === 'authentication'
          ? 'Too many authentication attempts. Please wait before trying again.'
          : blocked.name === 'mutations'
            ? 'Too many changes in a short time. Please slow down and try again.'
            : 'You are making requests too quickly. Please wait a moment and try again.',
        retryAfter: blocked.retryAfter,
      });
    }

    return next();
  } catch (error) {
    console.error('[security] Combined request rate limiter unavailable:', error?.message ?? error);
    res.setHeader('Retry-After', '10');
    return res.status(503).json({
      code: 'RATE_LIMIT_UNAVAILABLE',
      message: 'This service is temporarily protecting itself. Please try again shortly.',
    });
  }
});
app.use('/api/lan/results/server', express.json({ limit: '8mb', strict: true, inflate: false }));
app.use('/api/lan/mobile/verify-quiz-package', express.json({ limit: '8mb', strict: true, inflate: false }));
app.use(express.json({ limit: '256kb', strict: true, inflate: false }));

app.use('/api/auth',        authRoutes);
app.use('/api/users',       userRoutes);
app.use('/api/quizzes',     quizRoutes);
app.use('/api/subjects',    subjectRoutes);
app.use('/api/languages',   languageRoutes);
app.use('/api/rooms',       roomRoutes);
app.use('/api/results',     resultRoutes);
app.use('/api/review',      reviewRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/admin',       adminRoutes);
app.use('/api/reports',     reportRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/researchers', researcherRoutes);
app.use('/api/lan', lanRoutes);

app.use(errorHandler);

export default app;
