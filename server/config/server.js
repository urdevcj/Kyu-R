import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { generalLimiter } from '../middleware/rateLimiter.js';
import { errorHandler } from '../middleware/errorHandler.js';
import authRoutes        from '../routes/auth.routes.js';
import userRoutes        from '../routes/user.routes.js';
import quizRoutes        from '../routes/quiz.routes.js';
import questionRoutes    from '../routes/question.routes.js';
import subjectRoutes     from '../routes/subject.routes.js';
import languageRoutes    from '../routes/language.routes.js';
import roomRoutes        from '../routes/room.routes.js';
import resultRoutes      from '../routes/result.routes.js';
import reviewRoutes      from '../routes/review.routes.js';
import performanceRoutes from '../routes/performance.routes.js';
import adminRoutes       from '../routes/admin.routes.js';
import reportRoutes      from '../routes/report.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(generalLimiter);

app.use('/api/auth',        authRoutes);
app.use('/api/users',       userRoutes);
app.use('/api/quizzes',     quizRoutes);
app.use('/api/questions',   questionRoutes);
app.use('/api/subjects',    subjectRoutes);
app.use('/api/languages',   languageRoutes);
app.use('/api/rooms',       roomRoutes);
app.use('/api/results',     resultRoutes);
app.use('/api/review',      reviewRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/admin',       adminRoutes);
app.use('/api/reports',     reportRoutes);

app.use(errorHandler);

export default app;