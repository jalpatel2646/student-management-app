const app = require('./src/app');
const { NODE_ENV, PORT } = require('./src/config/env');
const { connectDB, disconnectDB } = require('./src/config/database');
const { assertJwtConfig } = require('./src/utils/token');

let server = null;
let shuttingDown = false;

const shutdown = async (signal) => {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`${signal} received, shutting down`);

  if (server) {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  }

  await disconnectDB();
  process.exit(0);
};

const start = async () => {
  assertJwtConfig();
  await connectDB();

  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`API listening on http://0.0.0.0:${PORT} (${NODE_ENV})`);
  });

  server.on('error', (error) => {
    console.error(`HTTP server error: ${error.message}`);
    process.exitCode = 1;
  });
};

start().catch(async (error) => {
  console.error(error.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
