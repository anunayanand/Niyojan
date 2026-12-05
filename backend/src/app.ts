import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import axios from 'axios';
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

  // APK Download endpoint: streams APK from APK_DOWNLOAD_URL as Niyojan.apk
  app.get('/download', async (req, res) => {
    const apkUrl = (process.env.APK_DOWNLOAD_URL || '').trim();
    if (!apkUrl) {
      res.status(503).json({
        success: false,
        error: {
          code: 'APK_URL_NOT_CONFIGURED',
          message: 'APK_DOWNLOAD_URL is not configured on the server.',
        },
      });
      return;
    }

    try {
      let targetUrl = apkUrl;

      // If configured URL is an Expo build page, try resolving the direct .apk artifact URL
      if (targetUrl.includes('expo.dev/') && targetUrl.includes('/builds/')) {
        const pageResp = await axios.get<string>(targetUrl, {
          responseType: 'text',
          maxRedirects: 10,
          timeout: 15000,
        });
        const match = String(pageResp.data || '').match(
          /https:\/\/expo\.dev\/artifacts\/eas\/[^"'\s\\<>]+\.apk/i
        );
        if (match && match[0]) {
          targetUrl = match[0];
        }
      }

      const upstream = await axios.get(targetUrl, {
        responseType: 'stream',
        maxRedirects: 10,
        timeout: 60000,
      });

      const contentType = String(upstream.headers['content-type'] || '').toLowerCase();
      if (contentType.includes('text/html')) {
        upstream.data.destroy();
        res.status(502).json({
          success: false,
          error: {
            code: 'APK_URL_IS_HTML',
            message:
              'APK_DOWNLOAD_URL returned an HTML webpage instead of an .apk binary. Set APK_DOWNLOAD_URL to the direct .apk artifact URL (e.g. https://expo.dev/artifacts/eas/...apk).',
          },
        });
        return;
      }

      res.setHeader('Content-Disposition', 'attachment; filename="Niyojan.apk"');
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      if (upstream.headers['content-length']) {
        res.setHeader('Content-Length', String(upstream.headers['content-length']));
      }

      upstream.data.on('error', (streamErr: Error) => {
        console.error('[APK Download Stream Error]', streamErr.message);
        if (!res.headersSent) {
          res.status(502).json({
            success: false,
            error: { code: 'APK_STREAM_FAILED', message: 'Failed to stream APK file' },
          });
        } else {
          res.end();
        }
      });

      upstream.data.pipe(res);
    } catch (err: any) {
      console.error('[APK Download Error]', err?.message || err);
      if (!res.headersSent) {
        res.status(502).json({
          success: false,
          error: {
            code: 'APK_DOWNLOAD_FAILED',
            message: 'Unable to fetch APK from the configured URL.',
          },
        });
      }
    }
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
