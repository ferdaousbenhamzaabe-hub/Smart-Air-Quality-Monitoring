// Chargement et validation des variables d'environnement
const dotenv = require('dotenv');

dotenv.config();

const required = ['MONGODB_URI', 'JWT_SECRET', 'PORT', 'MQTT_URL', 'MQTT_TEAM_LEVEL', 'MQTT_TEAM'];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`[ENV] Variable manquante : ${key}`);
    process.exit(1);
  }
}

module.exports = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
  MQTT_URL: process.env.MQTT_URL,
  MQTT_TEAM_LEVEL: process.env.MQTT_TEAM_LEVEL,
  MQTT_TEAM: process.env.MQTT_TEAM,
};