const mongoose = require('mongoose');

const zoneSensorSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  zone: { type: String, required: true, index: true },
  thresholds: {
    // Seuils historiques PM2.5 / CO2 : ne pas supprimer.
    pm25GoodMax: { type: Number, default: 15 },
    pm25ModerateMax: { type: Number, default: 35 },
    co2GoodMax: { type: Number, default: 800 },
    co2ModerateMax: { type: Number, default: 1200 },
    // Seuils initiaux MQ-135 en valeur ADC brute ESP32 (à calibrer sur le montage).
    mq135GoodMax: { type: Number, default: 1000 },
    mq135ModerateMax: { type: Number, default: 1400 },
    gasDetectionThreshold: { type: Number, default: 1400 },
  },
  ledState: { type: String, enum: ['GREEN', 'AMBER', 'RED', 'OFF'], default: 'OFF' },
  lastIndex: { type: String, enum: ['bon', 'moyen', 'mauvais'], default: 'bon' },
  status: { type: String, enum: ['online', 'offline'], default: 'offline' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  lastSeenAt: { type: Date, default: null },
});

module.exports = mongoose.model('ZoneSensor', zoneSensorSchema);
