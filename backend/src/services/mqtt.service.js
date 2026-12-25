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
const VALID_LED = ['GREEN', 'AMBER', 'RED', 'OFF'];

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

function computeMq135Index(raw, thresholds) {
  const t = thresholds || {};
  const good = t.mq135GoodMax ?? 1000;
  const moderate = t.mq135ModerateMax ?? 1400;
  if (raw <= good) return 'bon';
  if (raw <= moderate) return 'moyen';
  return 'mauvais';
}

function ledForIndex(indexLevel) {
  if (indexLevel === 'bon') return 'GREEN';
  if (indexLevel === 'moyen') return 'AMBER';
  return 'RED';
}

async function createAirAlertOnce({ deviceId, zone, type, severity, message }) {
  const recent = await Alert.findOne({
    deviceId,
    type,
    acknowledged: false,
    timestamp: { $gte: new Date(Date.now() - 30000) },
  });
  if (recent) return;
  await Alert.create({ deviceId, zone, type, severity, message });
}

async function handleTelemetry(raw) {
  let data;
  try { data = JSON.parse(raw); }
  catch { console.warn('[MQTT] JSON invalide ignoré:', raw); return; }

  const hasLegacy = Number.isFinite(data.pm25) && Number.isFinite(data.co2);
  const hasMq135 = Number.isFinite(data.mq135Raw);
  if (!data.deviceId || (!hasLegacy && !hasMq135)) {
    console.warn('[MQTT] Payload incomplet : deviceId + (pm25/co2 ou mq135Raw) requis', data);
    return;
  }
  if (!['real', 'simulated'].includes(data.source)) {
    console.warn('[MQTT] source doit être real ou simulated; message ignoré', data);
    return;
  }

  const sensor = await ZoneSensor.findOne({ deviceId: data.deviceId });
  const thresholds = sensor?.thresholds || {};
  const gasThreshold = thresholds.gasDetectionThreshold ?? 1400;
  const gasDetected = typeof data.gasDetected === 'boolean'
    ? data.gasDetected
    : (hasMq135 && data.mq135Raw >= gasThreshold);

  // Priorité à MQ-135 lorsqu'il est fourni; PM2.5/CO2 restent supportés.
  let indexLevel = hasMq135
    ? computeMq135Index(data.mq135Raw, thresholds)
    : computeIndexLevel(data.pm25, data.co2, thresholds);
  if (gasDetected) indexLevel = 'mauvais';

  const ledState = VALID_LED.includes(data.ledState)
    ? data.ledState
    : ledForIndex(indexLevel);
  const zone = data.zone || sensor?.zone || 'Zone inconnue';
  const timestamp = data.timestamp && !Number.isNaN(Date.parse(data.timestamp))
    ? new Date(data.timestamp) : new Date();

  const measurement = await Measurement.create({
    deviceId: data.deviceId,
    zone,
    timestamp,
    source: data.source,
    temperature: Number.isFinite(data.temperature) ? data.temperature : undefined,
    humidity: Number.isFinite(data.humidity) ? data.humidity : undefined,
    pm25: Number.isFinite(data.pm25) ? data.pm25 : undefined,
    co2: Number.isFinite(data.co2) ? data.co2 : undefined,
    mq135Raw: hasMq135 ? data.mq135Raw : undefined,
    gasDetected,
    indexLevel,
    ledState,
  });

  console.log(`[MQTT] Mesure enregistrée: ${measurement.deviceId} ${indexLevel} | source=${data.source} | MQ135=${hasMq135 ? data.mq135Raw : 'n/a'} | PM2.5=${hasLegacy ? data.pm25 : 'n/a'} | CO2=${hasLegacy ? data.co2 : 'n/a'}`);

  if (sensor) {
    sensor.lastIndex = indexLevel;
    sensor.ledState = ledState;
    sensor.status = 'online';
    sensor.lastSeenAt = new Date();
    await sensor.save();
  }

  if (gasDetected) {
    await createAirAlertOnce({
      deviceId: data.deviceId, zone, type: 'VENTILATION_NEEDED', severity: 'mauvais',
      message: `Détection de gaz par MQ-135 (valeur brute ADC: ${data.mq135Raw ?? 'non fournie'}; seuil: ${gasThreshold}) — aération recommandée.`,
    });
  } else if (indexLevel === 'mauvais') {
    await createAirAlertOnce({
      deviceId: data.deviceId, zone, type: 'AIR_QUALITY', severity: 'mauvais',
      message: hasMq135
        ? `Qualité de l'air mauvaise (MQ-135 brut: ${data.mq135Raw}) — aération recommandée.`
        : `Qualité de l'air mauvaise (PM2.5: ${data.pm25} µg/m³, CO2: ${data.co2} ppm) — aération recommandée.`,
    });
  }

  // En cas de mauvais indice, demander la LED rouge au firmware.
  if (indexLevel === 'mauvais' && client) {
    client.publish(TOPICS.COMMAND, JSON.stringify({
      deviceId: data.deviceId, ledState: 'RED', timestamp: new Date().toISOString(),
    }));
  }
}

async function handleStatus(raw) {
  let status = raw.trim();
  let deviceId = null;
  try {
    const parsed = JSON.parse(status);
    status = parsed.status || status;
    deviceId = parsed.deviceId || null;
  } catch { /* ancien format texte online/offline conservé */ }

  console.log(`[MQTT] Status reçu: ${status}${deviceId ? ` (${deviceId})` : ''}`);
  if (!['online', 'offline'].includes(status)) return;
  let sensor = deviceId ? await ZoneSensor.findOne({ deviceId }) : null;
  let latest = null;
  if (!deviceId) {
    latest = await Measurement.findOne().sort({ timestamp: -1 });
    if (latest) sensor = await ZoneSensor.findOne({ deviceId: latest.deviceId });
    deviceId = latest?.deviceId;
  }
  if (sensor) {
    sensor.status = status;
    if (status === 'online') sensor.lastSeenAt = new Date();
    await sensor.save();
  }
  if (status === 'offline' && deviceId) {
    latest = latest || await Measurement.findOne({ deviceId }).sort({ timestamp: -1 });
    await createAirAlertOnce({
      deviceId,
      zone: latest?.zone || sensor?.zone || 'Zone inconnue',
      type: 'OFFLINE', severity: 'moyen',
      message: `Nœud ${deviceId} hors ligne`,
    });
  }
}

async function handleAlert(raw) {
  let alertData;
  try { alertData = JSON.parse(raw); }
  catch { console.warn('[MQTT] Alerte JSON invalide ignorée:', raw); return; }
  if (!alertData.deviceId) return;
  await createAirAlertOnce({
    deviceId: alertData.deviceId,
    zone: alertData.zone || 'Zone inconnue',
    type: ['OFFLINE', 'AIR_QUALITY', 'VENTILATION_NEEDED'].includes(alertData.type) ? alertData.type : 'AIR_QUALITY',
    severity: ['bon', 'moyen', 'mauvais'].includes(alertData.severity) ? alertData.severity : 'mauvais',
    message: alertData.message || "Alerte qualité de l'air",
  });
  console.log(`[MQTT] Alerte traitée: ${alertData.deviceId}`);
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
    try {
      const raw = message.toString();
      if (topic === TOPICS.TELEMETRY) await handleTelemetry(raw);
      else if (topic === TOPICS.STATUS) await handleStatus(raw);
      else if (topic === TOPICS.ALERTS) await handleAlert(raw);
    } catch (err) { console.error('[MQTT] Erreur traitement message:', err); }
  });
  client.on('error', (err) => console.error('[MQTT] Erreur:', err.message));
  return client;
}

function publishCommand(payload) {
  if (!client || !client.connected) {
    console.warn('[MQTT] Client non connecté, commande ignorée');
    return false;
  }
  client.publish(TOPICS.COMMAND, JSON.stringify(payload));
  return true;
}

module.exports = { connectMqtt, publishCommand, TOPICS };
