import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateEnvironment } from './config/environment.js';

let server = null;

async function startServer() {
  try {
    validateEnvironment();
    await connectDB();

    server = app.listen(env.port, () => {
      console.log(`GuildForge API listening on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error(`Startup failed: ${err.message}`);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Closing server gracefully...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error(`Graceful shutdown error: ${err.message}`);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason?.message || reason);
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  shutdown('uncaughtException');
});

startServer();
