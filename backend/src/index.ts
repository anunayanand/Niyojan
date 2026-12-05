import axios from 'axios';
import { createApp } from './app';
import { config } from './config';
import { connectDB } from './utils/db';

const KEEP_ALIVE_INTERVAL_MS = 60 * 1000; // 1 minute

function startKeepAlivePing() {
  const baseUrl = (
    process.env.RENDER_EXTERNAL_URL ||
    process.env.APP_PUBLIC_URL ||
    `http://127.0.0.1:${config.port}`
  ).replace(/\/+$/, '');
  const healthUrl = `${baseUrl}/health`;

  console.log(`[Keep-Alive] Scheduled /health ping every 60s -> ${healthUrl}`);
  setInterval(async () => {
    try {
      await axios.get(healthUrl, { timeout: 10000 });
    } catch (err: any) {
      console.warn(`[Keep-Alive] /health ping warning: ${err?.message || 'request failed'}`);
    }
  }, KEEP_ALIVE_INTERVAL_MS);
}

async function startServer() {
  console.log('[Server] Initializing Niyojan Backend...');

  // Start HTTP server immediately so /health and network checks respond
  const app = createApp();

  const server = app.listen(config.port, '0.0.0.0', async () => {
    console.log(`[Server] Niyojan Backend listening on 0.0.0.0:${config.port} (${config.env})`);
    console.log(`[Server] Health check available at http://localhost:${config.port}/health`);
    console.log(`[Server] APK download available at http://localhost:${config.port}/download`);
    console.log(`[Server] API v1 available at http://localhost:${config.port}/api/v1\n`);

    // Connect to database
    console.log('[Server] Connecting to MongoDB Atlas...');
    await connectDB();

    // Keep backend active by pinging /health every 1 minute
    startKeepAlivePing();
  });

  server.on('error', (err: any) => {
    console.error('[Server] Fatal server error:', err);
    process.exit(1);
  });
}

startServer();
