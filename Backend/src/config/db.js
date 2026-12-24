import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './environment.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

export async function connectDB(uriOverride) {
  const targetUri = uriOverride || env.mongoUri;
  if (!targetUri) {
    throw new Error('MongoDB connection URI is not configured.');
  }

  if (env.mongoDnsServers.length > 0 && targetUri.startsWith('mongodb+srv://')) {
    dns.setServers(env.mongoDnsServers);
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB runtime error: ${err.message}`);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });
    listenersRegistered = true;
  }

  const conn = await mongoose.connect(targetUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected (database: ${conn.connection.name})`);
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

export function getDatabaseHealth() {
  const readyState = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[readyState] || 'unknown',
    readyState,
  };
}
