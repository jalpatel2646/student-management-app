const mongoose = require('mongoose');
const { MONGODB_URI, NODE_ENV } = require('./env');

const CONNECT_TIMEOUT_MS = 10000;
const SERVER_SELECTION_TIMEOUT_MS = 10000;
const MAX_POOL_SIZE = 10;

let connectionPromise = null;
let listenersRegistered = false;
let hasConnected = false;
let isClosing = false;

function redactConnectionString(value) {
  if (typeof value !== 'string') {
    return 'Unknown MongoDB error';
  }

  return value.replace(
    /(mongodb(?:\+srv)?:\/\/)[^@\s/]+@/gi,
    '$1***:***@',
  );
}

function assertMongoUri() {
  if (!MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not configured. Add it to backend/.env (see backend/.env.example).',
    );
  }

  if (!/^mongodb(\+srv)?:\/\//i.test(MONGODB_URI)) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }
}

function registerConnectionEvents() {
  if (listenersRegistered) {
    return;
  }

  const { connection } = mongoose;

  connection.on('connected', () => {
    hasConnected = true;
  });

  connection.on('error', (error) => {
    console.error(`MongoDB connection error: ${redactConnectionString(error.message)}`);
  });

  connection.on('disconnected', () => {
    if (!hasConnected || isClosing) {
      return;
    }

    console.warn('MongoDB disconnected. The driver will retry while the process is running.');
  });

  connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
  });

  listenersRegistered = true;
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  assertMongoUri();
  registerConnectionEvents();

  connectionPromise = mongoose
    .connect(MONGODB_URI, {
      connectTimeoutMS: CONNECT_TIMEOUT_MS,
      serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
      maxPoolSize: MAX_POOL_SIZE,
      autoIndex: NODE_ENV !== 'production',
    })
    .then((mongo) => {
      console.log(`MongoDB connected (database: ${mongo.connection.name})`);
      return mongo.connection;
    })
    .catch((error) => {
      connectionPromise = null;
      const wrapped = new Error(
        `MongoDB connection failed: ${redactConnectionString(error.message)}`,
      );
      wrapped.cause = error;
      throw wrapped;
    });

  return connectionPromise;
}

async function disconnectDB() {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  isClosing = true;

  try {
    await mongoose.connection.close();
  } finally {
    connectionPromise = null;
    isClosing = false;
  }

  console.log('MongoDB connection closed');
}

module.exports = {
  connectDB,
  disconnectDB,
};
