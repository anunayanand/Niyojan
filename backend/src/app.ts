import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import routes from './routes';
import { apiRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  // Security Middleware
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // General rate limiting
  app.use('/api', apiRateLimiter);

  // Health check endpoint (useful for Render health checks and mobile network tests)
  app.get('/health', (req, res) => {
    const mongoose = require('mongoose');
    const isDbReady = mongoose.connection.readyState === 1;
    res.status(200).json({
      status: 'ok',
      database: isDbReady ? 'connected' : 'disconnected_or_pending',
      timestamp: new Date().toISOString(),
      tip: isDbReady ? undefined : 'Please check MONGODB_URI in backend/.env',
    });
  });

  // API v1 routes
  app.use('/api/v1', routes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: `Route not found: ${req.method} ${req.originalUrl}` },
    });
  });

  // Central error handling
  app.use(errorHandler);

  return app;
}
