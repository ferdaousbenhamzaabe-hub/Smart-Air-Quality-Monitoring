// Simulateur multi-zones — Sujet 14, Équipe B (ferdaous-mariam)
// Connexion EMQX public : broker.emqx.io:1883
// Mode "simulated" — sans ESP32 ni capteurs physiques

const mqtt = require('mqtt');

const TEAM_LEVEL = 'B';
const TEAM = 'ferdaous-mariam';
const BASE = `kit-esp32/14/${TEAM_LEVEL}/${TEAM}`;

const TOPIC_TELEMETRY = `${BASE}/telemetry`;
const TOPIC_COMMAND   = `${BASE}/command`;
const TOPIC_STATUS    = `${BASE}/status`;
const TOPIC_ALERTS    = `${BASE}/alerts`;

const BROKER_URL = 'mqtt://broker.emqx.io:1883';

const ZONES = [
  { deviceId: 'air-node-01', zone: 'Zone A - Salle TP',      profile: 'mauvais' },
  { deviceId: 'air-node-02', zone: 'Zone B - Couloir',      profile: 'moyen'   },
  { deviceId: 'air-node-03', zone: 'Zone C - Bibliothèque', profile: 'bon'     },
];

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

let ledStates = {
  'air-node-01': 'AMBER',
  'air-node-02': 'AMBER',
  'air-node-03': 'GREEN',
};

let tick = 0;
let offlineMode = false;

function randomBetween(min, max) {
  return +(min + Math.random() * (max - min)).toFixed(1);
}

function generateMeasure(zoneDef) {
  const { profile } = zoneDef;
  let pm25, co2;

  if (profile === 'mauvais') {
    pm25 = randomBetween(36, 75);
    co2  = Math.round(randomBetween(1000, 1400));
  } else if (profile === 'moyen') {
    pm25 = randomBetween(16, 35);
    co2  = Math.round(randomBetween(800, 1200));
  } else {
    pm25 = randomBetween(5, 15);
    co2  = Math.round(randomBetween(500, 800));
  }

  // Alternance ponctuelle pour éviter un profil trop fixe
  if (tick % 7 === 0 && profile === 'mauvais') {
    pm25 = randomBetween(16, 30);
    co2  = Math.round(randomBetween(800, 1100));
  } else if (tick % 5 === 0 && profile === 'bon') {
    pm25 = randomBetween(16, 25);
    co2  = Math.round(randomBetween(800, 1000));
  }

  const indexLevel = pm25 <= 15 ? 'bon' : pm25 <= 35 ? 'moyen' : 'mauvais';
  const ledState = indexLevel === 'bon' ? 'GREEN' : indexLevel === 'moyen' ? 'AMBER' : 'RED';
  ledStates[zoneDef.deviceId] = ledState;

  return {
    deviceId: zoneDef.deviceId,
    zone: zoneDef.zone,
    timestamp: new Date().toISOString(),
    source: 'simulated',
    temperature: randomBetween(20, 26),
    humidity: randomBetween(40, 60),
    pm25,
    co2,
    indexLevel,
    ledState,
  };
}

client.on('connect', () => {
  console.log('[SIM] Connecté à EMQX:', BROKER_URL);
  client.publish(TOPIC_STATUS, 'online', { qos: 1, retain: true });

  client.subscribe(TOPIC_COMMAND, (err) => {
    if (err) console.error('[SIM] Erreur subscribe:', err);
    else console.log('[SIM] Abonné à', TOPIC_COMMAND);
  });

  // Boucle télémétrie toutes les 5 s
  setInterval(() => {
    tick++;

    // Toutes les 20 mesures (~100 s), simuler une coupure offline pendant 10 s
    if (tick % 20 === 0 && !offlineMode) {
      offlineMode = true;
      console.log('[SIM] >>> Simulation d\'inactivité (offline) pendant 10 s');
      client.publish(TOPIC_STATUS, 'offline', { qos: 1, retain: true });
      setTimeout(() => {
        offlineMode = false;
        console.log('[SIM] >>> Retour en ligne');
        client.publish(TOPIC_STATUS, 'online', { qos: 1, retain: true });
      }, 10000);
    }

    if (offlineMode) {
      console.log('[SIM] (inactivité en cours — aucune télémétrie publiée)');
      return;
    }

    ZONES.forEach((z) => {
      const payload = generateMeasure(z);
      client.publish(TOPIC_TELEMETRY, JSON.stringify(payload));
      console.log(`[SIM] ${payload.deviceId} (${payload.zone}) -> ${payload.indexLevel} | PM2.5=${payload.pm25} | CO2=${payload.co2} | LED=${payload.ledState}`);

      if (payload.indexLevel === 'mauvais') {
        const alertPayload = {
          deviceId: payload.deviceId,
          zone: payload.zone,
          type: 'AIR_QUALITY',
          severity: 'mauvais',
          message: `Qualité mauvaise (PM2.5: ${payload.pm25} µg/m³, CO2: ${payload.co2} ppm) — aération recommandée`,
          timestamp: payload.timestamp,
          source: 'simulated',
        };
        client.publish(TOPIC_ALERTS, JSON.stringify(alertPayload));
      }
    });
  }, 5000);
});

client.on('message', (topic, message) => {
  if (topic === TOPIC_COMMAND) {
    try {
      const cmd = JSON.parse(message.toString());
      console.log('[SIM] commande reçue:', cmd);
      if (cmd.ledState && cmd.deviceId) {
        ledStates[cmd.deviceId] = cmd.ledState;
        console.log(`[SIM] -> LED ${cmd.deviceId} simulé: ${cmd.ledState}`);
      }
    } catch (e) {
      console.warn('[SIM] commande invalide ignorée:', message.toString());
    }
  }
});

client.on('close', () => {
  console.warn('[SIM] Connexion MQTT fermée');
});