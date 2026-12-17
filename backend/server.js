const express = require('express');
const cors = require('cors');
const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/auth.routes');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'smart-air-backend', timestamp: new Date().toISOString() });
});
app.use('/api/auth', authRoutes);

async function start() {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`[API] Serveur démarré sur http://localhost:${env.PORT}`);
  });
}

start();