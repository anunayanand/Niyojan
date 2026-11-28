import { createApp } from './app';
import { config } from './config';
import { connectDB, getDbStatus } from './utils/db';

async function startServer() {
  console.log('[Server] Initializing Niyojan Backend...');

  // Start HTTP server immediately so /health and network checks respond
  const app = createApp();

  const server = app.listen(config.port, '0.0.0.0', async () => {
    console.log(`[Server] Niyojan Backend listening on 0.0.0.0:${config.port} (${config.env})`);
    console.log(`[Server] Health check available at http://localhost:${config.port}/health`);
    console.log(`[Server] API v1 available at http://localhost:${config.port}/api/v1\n`);

    // Connect to database
    console.log('[Server] Connecting to MongoDB Atlas...');
    await connectDB();
  });

  server.on('error', (err: any) => {
    console.error('[Server] Fatal server error:', err);
    process.exit(1);
  });
}

startServer();
