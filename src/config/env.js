require('dotenv').config();

// Accept MONGO_URL as a convenience alias for MONGODB_URI.
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
  throw new Error(
    'Missing required environment variable: MONGODB_URI (or MONGO_URL)'
  );
}

if (!jwtSecret) {
  throw new Error('Missing required environment variable: JWT_SECRET');
}

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri,
  dbName: process.env.DB_NAME || undefined,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
