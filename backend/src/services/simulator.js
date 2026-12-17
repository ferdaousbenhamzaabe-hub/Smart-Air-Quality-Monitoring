// Simulateur qualité de l'air — Sujet 14, Équipe B (ferdaous-mariam)
// Connexion EMQX public : broker.emqx.io:1883
// Mode "simulated" — sans ESP32

const mqtt = require('mqtt');

const TEAM_LEVEL = 'B';
const TEAM = 'ferdaous-mariam';
const BASE = `kit-esp32/14/${TEAM_LEVEL}/${TEAM}`;

const TOPIC_TELEMETRY = `${BASE}/telemetry`;
const TOPIC_COMMAND   = `${BASE}/command`;
const TOPIC_STATUS    = `${BASE}/status`;
const TOPIC_ALERTS    = `${BASE}/alerts`;

const BROKER_URL = 'mqtt://broker.emqx.io:1883';

const client = mqtt.connect(BROKER_URL, {
  clientId: `sim-${TEAM}-${Math.random().toString(16).slice(2, 8)}`,
  reconnectPeriod: 1000,
  will: {
    topic: TOPIC_STATUS,
    payload: 'offline',
    qos: 1,
    retain: true,
  },
});

let ledState = 'AMBER';

client.on('connect', () => {
  console.log('[SIM] Connecté à EMQX:', BROKER_URL);
  client.publish(TOPIC_STATUS, 'online', { qos: 1, retain: true });

  client.subscribe(TOPIC_COMMAND, (err) => {
    if (err) console.error('[SIM] Erreur subscribe:', err);
    else console.log('[SIM] Abonné à', TOPIC_COMMAND);
  });

  setInterval(() => {
    const pm25 = +(20 + Math.random() * 40).toFixed(1);
    const co2 = Math.round(700 + Math.random() * 700);
    const indexLevel = pm25 <= 15 ? 'bon' : pm25 <= 35 ? 'moyen' : 'mauvais';

    if (indexLevel === 'bon') ledState = 'GREEN';
    else if (indexLevel === 'moyen') ledState = 'AMBER';
    else ledState = 'RED';

    const payload = {
      deviceId: 'air-node-01',
      zone: 'Zone A - Salle TP',
      timestamp: new Date().toISOString(),
      source: 'simulated',
      temperature: +(20 + Math.random() * 5).toFixed(1),
      humidity: +(40 + Math.random() * 15).toFixed(1),
      pm25,
      co2,
      indexLevel,
      ledState,
    };

    client.publish(TOPIC_TELEMETRY, JSON.stringify(payload));
    console.log('[SIM] telemetry ->', payload.indexLevel, '| PM2.5:', pm25, '| CO2:', co2, '| LED:', ledState);
  }, 5000);
});

client.on('message', (topic, message) => {
  if (topic === TOPIC_COMMAND) {
    try {
      const cmd = JSON.parse(message.toString());
      console.log('[SIM] commande reçue:', cmd);
      if (cmd.ledState) {
        ledState = cmd.ledState;
        console.log('[SIM] -> LED état simulé:', ledState);
      }
    } catch (e) {
      console.warn('[SIM] commande invalide ignorée:', message.toString());
    }
  }
});

client.on('close', () => {
  console.warn('[SIM] Connexion MQTT fermée');
});