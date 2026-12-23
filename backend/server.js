import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedPropertiesIfEmpty } from './config/seedProperties.js';
import { seedAdminIfMissing } from './config/seedAdmin.js';
import app from './app.js';

let server;

const startServer = async () => {
  try {
    await connectDB();
    await seedPropertiesIfEmpty();
    await seedAdminIfMissing();

    server = app.listen(env.port, () => {
      console.log(
        `[Server] Running in ${env.nodeEnv} mode on http://localhost:${env.port}`
      );
    });
  } catch (error) {
    console.error(`[Server] Failed to start: ${error.message}`);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`[Server] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  console.error('[Server] Unhandled Rejection:', reason);
  shutdown('unhandledRejection');
});

startServer();
