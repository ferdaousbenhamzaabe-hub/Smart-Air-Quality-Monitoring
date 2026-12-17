const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('[DB] Connecté à MongoDB Atlas');
  } catch (err) {
    console.error('[DB] Erreur de connexion :', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;