import mongoose from 'mongoose';
import { config } from '../config';

let isConnected = false;

export function getDbStatus(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}

export async function connectDB(): Promise<typeof mongoose | null> {
  if (config.mongoUri.includes('<username>') || config.mongoUri.includes('<password>')) {
    console.warn('\n⚠️ [MongoDB] Notice: MONGODB_URI in backend/.env still contains placeholder <username> or <password>.');
    console.warn('⚠️ [MongoDB] Please update MONGODB_URI with your MongoDB Atlas credentials.\n');
    return null;
  }

  try {
    const conn = await mongoose.connect(config.mongoUri);
    isConnected = true;
    console.log(`[MongoDB] Connected successfully to database: ${conn.connection.name}`);
    return conn;
  } catch (error: any) {
    isConnected = false;
    console.error(`\n❌ [MongoDB] Connection error (${config.mongoUri}):`, error.message);
    console.error('👉 Tip: If using MongoDB Atlas, check your network whitelist (0.0.0.0/0) and credentials in backend/.env.\n');
    return null;
  }
}

export async function disconnectDB(): Promise<void> {
  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('[MongoDB] Disconnected');
  } catch (error) {
    console.error('[MongoDB] Disconnect error:', error);
  }
}
