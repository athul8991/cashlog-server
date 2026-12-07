const mongoose = require('mongoose');
const app = require('./src/app');
const env = require('./src/config/env');
const connectDatabase = require('./src/config/db');

let server;

connectDatabase()
  .then(() => {
    server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`Cashlog API listening on port ${env.port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error.message);
    console.error('Error name:', error.name);
    if (error.code) console.error('Error code:', error.code);
    if (error.reason) {
      console.error(
        'Underlying reason:',
        error.reason.code || error.reason.message
      );
    }
    process.exit(1);
  });

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);

  const closeDatabase = async () => {
    try {
      await mongoose.connection.close();
    } finally {
      process.exit(0);
    }
  };

  if (!server) {
    await closeDatabase();
    return;
  }

  server.close(closeDatabase);
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
