import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/environment.js';
import { errorHandler } from './middleware/error.middleware.js';
import { notFoundHandler } from './middleware/notFound.middleware.js';
import { apiLimiter } from './middleware/rateLimit.middleware.js';
import authRoutes from './routes/auth.routes.js';
import discoveryRoutes from './routes/discovery.routes.js';
import githubRoutes from './routes/github.routes.js';
import healthRoutes from './routes/health.routes.js';
import invitationRoutes from './routes/invitation.routes.js';
import squadRoutes from './routes/squad.routes.js';
import teamRoutes from './routes/team.routes.js';
import universityRoutes from './routes/university.routes.js';
import userRoutes from './routes/user.routes.js';
import { ApiError } from './utils/ApiError.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(helmet());

  // Credentialed CORS restricted to configured frontend origins
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new ApiError(403, `CORS: Origin ${origin} is not allowed.`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Root status probe for hosting platforms
  app.get('/', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'GuildForge API is running.',
      health: '/api/health',
    });
  });

  // Health route before rate limiter so infrastructure probes are never throttled
  app.use('/api/health', healthRoutes);

  // Apply general API rate limiting
  app.use('/api', apiLimiter);

  // Phase 1 & Phase 2 API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/github', githubRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/discovery', discoveryRoutes);
  app.use('/api/squads', squadRoutes);
  app.use('/api/invitations', invitationRoutes);
  app.use('/api/universities', universityRoutes);

  // Preserved legacy team routes from existing repository
  app.use('/api/team', teamRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
