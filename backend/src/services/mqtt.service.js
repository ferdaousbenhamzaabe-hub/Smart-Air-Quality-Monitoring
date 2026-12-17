const mqtt = require('mqtt');
const env = require('../config/env');

const BASE = `kit-esp32/14/${env.MQTT_TEAM_LEVEL}/${env.MQTT_TEAM}`;

const TOPICS = {
  TELEMETRY: `${BASE}/telemetry`,
  COMMAND: `${BASE}/command`,
  STATUS: `${BASE}/status`,
  ALERTS: `${BASE}/alerts`,
};

let client = null;

function connectMqtt() {
  if (client) return client;

  client = mqtt.connect(env.MQTT_URL, {
    clientId: `backend-${env.MQTT_TEAM}-${Math.random().toString(16).slice(2, 8)}`,
    reconnectPeriod: 2000,
  });

  client.on('connect', () => {
    console.log('[MQTT] Backend connecté à', env.MQTT_URL);
    client.subscribe([TOPICS.TELEMETRY, TOPICS.STATUS, TOPICS.ALERTS], (err) => {
      if (err) console.error('[MQTT] Erreur subscribe:', err);
      else console.log('[MQTT] Abonné à telemetry/status/alerts');
    });
  });

  client.on('error', (err) => console.error('[MQTT] Erreur:', err.message));

  return client;
}

function publishCommand(payload) {
  if (!client) {
    console.warn('[MQTT] Client non connecté, commande ignorée');
    return false;
  }
  client.publish(TOPICS.COMMAND, JSON.stringify(payload));
  return true;
}

module.exports = { connectMqtt, publishCommand, TOPICS };