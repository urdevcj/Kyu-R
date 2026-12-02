import express          from 'express';
import cors             from 'cors';
import helmet           from 'helmet';
import { generalLimiter, mutationLimiter, preAuthLimiter } from '../middleware/rateLimiter.js';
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

const app = express();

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
app.use(preAuthLimiter);
app.use(verifyAppCheck);
app.use(express.json({ limit: '256kb', strict: true, inflate: false }));
app.use(identifyRateLimitUser);
app.use(generalLimiter);
app.use('/api', (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();
  return mutationLimiter(req, res, next);
});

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

app.use(errorHandler);

export default app;
