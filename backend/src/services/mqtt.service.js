const mqtt = require('mqtt');
const env = require('../config/env');
const Measurement = require('../models/Measurement');
const ZoneSensor = require('../models/ZoneSensor');
const Alert = require('../models/Alert');

const BASE = `kit-esp32/14/${env.MQTT_TEAM_LEVEL}/${env.MQTT_TEAM}`;

const TOPICS = {
  TELEMETRY: `${BASE}/telemetry`,
  COMMAND: `${BASE}/command`,
  STATUS: `${BASE}/status`,
  ALERTS: `${BASE}/alerts`,
};

let client = null;

function computeIndexLevel(pm25, co2, thresholds) {
  const t = thresholds || {};
  const pmGood = t.pm25GoodMax ?? 15;
  const pmMod = t.pm25ModerateMax ?? 35;
  const co2Good = t.co2GoodMax ?? 800;
  const co2Mod = t.co2ModerateMax ?? 1200;

  if (pm25 <= pmGood && co2 <= co2Good) return 'bon';
  if (pm25 <= pmMod && co2 <= co2Mod) return 'moyen';
  return 'mauvais';
}

function ledForIndex(indexLevel) {
  if (indexLevel === 'bon') return 'GREEN';
  if (indexLevel === 'moyen') return 'AMBER';
  return 'RED';
}

async function handleTelemetry(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.warn('[MQTT] JSON invalide ignoré:', raw);
    return;
  }

  if (!data.deviceId || typeof data.pm25 !== 'number' || typeof data.co2 !== 'number') {
    console.warn('[MQTT] Payload incomplet ignoré:', data);
    return;
  }

  const sensor = await ZoneSensor.findOne({ deviceId: data.deviceId });
  const thresholds = sensor?.thresholds || {};
  const indexLevel = computeIndexLevel(data.pm25, data.co2, thresholds);
  const ledState = data.ledState || ledForIndex(indexLevel);

  const measurement = await Measurement.create({
    deviceId: data.deviceId,
    zone: data.zone || sensor?.zone || 'Zone inconnue',
    timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
    source: data.source === 'real' ? 'real' : 'simulated',
    temperature: data.temperature,
    humidity: data.humidity,
    pm25: data.pm25,
    co2: data.co2,
    indexLevel,
    ledState,
  });

  console.log(`[MQTT] Mesure enregistrée: ${measurement.deviceId} ${indexLevel} (PM2.5=${data.pm25}, CO2=${data.co2})`);

  if (sensor) {
    sensor.lastIndex = indexLevel;
    sensor.ledState = ledState;
    sensor.status = 'online';
    sensor.lastSeenAt = new Date();
    await sensor.save();
  }

  if (indexLevel === 'mauvais') {
    await Alert.create({
      deviceId: data.deviceId,
      zone: measurement.zone,
      type: 'AIR_QUALITY',
      severity: 'mauvais',
      message: `Qualité de l'air mauvaise (PM2.5: ${data.pm25} µg/m³, CO2: ${data.co2} ppm) — aération recommandée`,
    });
    if (client) {
      client.publish(TOPICS.COMMAND, JSON.stringify({
        deviceId: data.deviceId,
        ledState: 'RED',
        timestamp: new Date().toISOString(),
      }));
    }
  }
}

async function handleStatus(raw) {
  const status = raw.trim();
  console.log(`[MQTT] Status reçu: ${status}`);
  if (status === 'offline') {
    // Récupérer le dernier deviceId connu (celui qui a publié le plus récemment)
    const latest = await Measurement.findOne().sort({ timestamp: -1 });
    if (!latest) return;

    const sensor = await ZoneSensor.findOne({ deviceId: latest.deviceId });
    if (sensor) {
      sensor.status = 'offline';
      await sensor.save();
    }

    const recent = await Alert.findOne({
      deviceId: latest.deviceId,
      type: 'OFFLINE',
      timestamp: { $gte: new Date(Date.now() - 30000) },
    });
    if (!recent) {
      await Alert.create({
        deviceId: latest.deviceId,
        zone: latest.zone,
        type: 'OFFLINE',
        severity: 'moyen',
        message: `Nœud ${latest.deviceId} hors ligne`,
      });
    }
  }
}

async function handleAlert(raw) {
  let alertData;
  try {
    alertData = JSON.parse(raw);
  } catch (e) {
    console.warn('[MQTT] Alerte JSON invalide ignorée:', raw);
    return;
  }

  if (!alertData.deviceId) return;

  const recent = await Alert.findOne({
    deviceId: alertData.deviceId,
    type: alertData.type || 'AIR_QUALITY',
    timestamp: { $gte: new Date(Date.now() - 10000) },
  });
  if (recent) return; // déjà créée par handleTelemetry

  await Alert.create({
    deviceId: alertData.deviceId,
    zone: alertData.zone || 'Zone inconnue',
    type: alertData.type || 'AIR_QUALITY',
    severity: alertData.severity || 'mauvais',
    message: alertData.message || 'Qualité de l\'air mauvaise',
  });
  console.log(`[MQTT] Alerte créée depuis topic alerts: ${alertData.deviceId}`);
}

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

  client.on('message', async (topic, message) => {
    const raw = message.toString();
    try {
      if (topic === TOPICS.TELEMETRY) {
        await handleTelemetry(raw);
      } else if (topic === TOPICS.STATUS) {
        await handleStatus(raw);
      } else if (topic === TOPICS.ALERTS) {
        await handleAlert(raw);
      }
    } catch (err) {
      console.error('[MQTT] Erreur traitement message:', err);
    }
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