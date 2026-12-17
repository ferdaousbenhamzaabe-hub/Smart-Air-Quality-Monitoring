const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const express = require('express');
const cors = require('cors');
const env = require('./src/config/env');
const connectDB = require('./src/config/db');

const app = express();
app.use(cors());
app.use(express.json());

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'smart-air-backend', timestamp: new Date().toISOString() });
});

async function start() {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`[API] Serveur démarré sur http://localhost:${env.PORT}`);
  });
}

start();