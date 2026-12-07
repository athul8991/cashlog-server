const dns = require('dns').promises;
const mongoose = require('mongoose');
const env = require('./env');

const DNS_TIMEOUT_MS = 5000;
const SERVER_SELECTION_TIMEOUT_MS = 15000;

function redactUri(uri) {
  const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//, '');
  const atIndex = withoutScheme.indexOf('@');
  return atIndex >= 0 ? withoutScheme.slice(atIndex + 1) : withoutScheme;
}

function timeout(promise, ms, label) {
  let timer;
  const limit = new Promise((resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${label} timed out after ${ms}ms`)),
      ms
    );
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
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
      const records = await timeout(
        dns.resolveSrv(`_mongodb._tcp.${host}`),
        DNS_TIMEOUT_MS,
        'MongoDB SRV lookup'
      );
      console.log(`MongoDB SRV records found: ${records.length}`);
    } else {
      const address = host.split(':')[0];
      const records = await timeout(
        dns.lookup(address, { all: true }),
        DNS_TIMEOUT_MS,
        'MongoDB DNS lookup'
      );
      console.log(`MongoDB host resolved to ${records.length} address(es)`);
    }
  } catch (error) {
    // Do not abort here: let the driver produce its own detailed error.
    console.error(
      `MongoDB DNS pre-check failed for ${host}: ${error.code || error.message}`
    );
  }
}

async function connectDatabase() {
  mongoose.set('strictQuery', true);

  await describeTarget(env.mongoUri);

  const options = {
    serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
    connectTimeoutMS: 10000,
    ...(env.dbName ? { dbName: env.dbName } : {}),
  };

  await mongoose.connect(env.mongoUri, options);

  console.log('MongoDB connected');
}

module.exports = connectDatabase;
