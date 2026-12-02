const mongoose = require('mongoose');
const env = require('./env');

async function connectDatabase() {
  mongoose.set('strictQuery', true);

  const options = env.dbName ? { dbName: env.dbName } : {};
  await mongoose.connect(env.mongoUri, options);

  console.log('MongoDB connected');
}


module.exports = connectDatabase;
