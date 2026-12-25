
const express = require('express')
const cors = require('cors')
const env = require('./src/config/env')
const connectDB = require('./src/config/db')

const authRoutes = require('./src/routes/auth.routes')
const userRoutes = require('./src/routes/user.routes')
const nodeRoutes = require('./src/routes/node.routes')
const measurementRoutes = require('./src/routes/measurement.routes')
const zoneRoutes = require('./src/routes/zone.routes')
const alertRoutes = require('./src/routes/alert.routes')
const auditRoutes = require('./src/routes/audit.routes')

const { connectMqtt } = require('./src/services/mqtt.service')

const app = express()

// Middlewares
app.use(cors())
app.use(express.json())

// Vérification du serveur
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'smart-air-backend',
    timestamp: new Date().toISOString(),
  })
})

// Routes API
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/nodes', nodeRoutes)
app.use('/api/measurements', measurementRoutes)
app.use('/api/zones', zoneRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/audit', auditRoutes)

// Démarrage du serveur
async function start() {
  try {
    await connectDB()
    connectMqtt()

    app.listen(env.PORT, () => {
      console.log(`[API] Serveur démarré sur http://localhost:${env.PORT}`)
    })
  } catch (err) {
    console.error('[API] Erreur de démarrage :', err)
    process.exit(1)
  }
}

start()
