const dns = require('dns').promises;
const mongoose = require('mongoose');
const env = require('./env');

function redactUri(uri) {
  const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//, '');
  const atIndex = withoutScheme.indexOf('@');
  return atIndex >= 0 ? withoutScheme.slice(atIndex + 1) : withoutScheme;
}

async function describeTarget(uri) {
  const isSrv = uri.startsWith('mongodb+srv://');
  const host = redactUri(uri).split('/')[0].split('?')[0];

  console.log(`MongoDB target: ${host} (srv=${isSrv})`);

  if (host.includes('<') || host.includes('>')) {
    console.error(
      'MongoDB URI still contains placeholders. Replace <username>, <password>, and <cluster-host> with real values.'
    );
  }

  try {
    if (isSrv) {
      const records = await dns.resolveSrv(`_mongodb._tcp.${host}`);
      console.log(`MongoDB SRV records found: ${records.length}`);
    } else {
      const address = host.split(':')[0];
      const records = await dns.lookup(address, { all: true });
      console.log(`MongoDB host resolved to ${records.length} address(es)`);
    }
  } catch (error) {
    console.error(
      `MongoDB DNS lookup failed for ${host}: ${error.code || error.message}`
    );
    throw error;
  }
}

async function connectDatabase() {
  mongoose.set('strictQuery', true);

  await describeTarget(env.mongoUri);

  const options = env.dbName ? { dbName: env.dbName } : {};
  console.log(env.mongoUri);
  
  await mongoose.connect(env.mongoUri, options);

  console.log('MongoDB connected');
}

module.exports = connectDatabase;
