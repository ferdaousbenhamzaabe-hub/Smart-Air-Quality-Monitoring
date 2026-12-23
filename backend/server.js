const express = require('express');
const cors = require('cors');
const env = require('./src/config/env');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/auth.routes');
const nodeRoutes = require('./src/routes/node.routes');
const measurementRoutes = require('./src/routes/measurement.routes');
const zoneRoutes = require('./src/routes/zone.routes');
const alertRoutes = require('./src/routes/alert.routes');
const auditRoutes = require('./src/routes/audit.routes');
const userRoutes = require('./src/routes/user.routes');
const { connectMqtt } = require('./src/services/mqtt.service');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'smart-air-backend', timestamp: new Date().toISOString() });
});
app.use('/api/auth', authRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/measurements', measurementRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/users', userRoutes);

async function start() {
  await connectDB();
  connectMqtt();
  app.listen(env.PORT, () => {
    console.log(`[API] Serveur démarré sur http://localhost:${env.PORT}`);
  });
}

start();