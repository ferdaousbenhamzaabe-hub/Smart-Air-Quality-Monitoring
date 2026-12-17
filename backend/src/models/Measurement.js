const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, index: true },
  zone: { type: String, required: true, index: true },
  timestamp: { type: Date, required: true, default: Date.now },
  source: { type: String, enum: ['real', 'simulated'], required: true },
  temperature: Number,
  humidity: Number,
  pm25: Number,
  co2: Number,
  indexLevel: { type: String, enum: ['bon', 'moyen', 'mauvais'], required: true },
  ledState: { type: String, enum: ['GREEN', 'AMBER', 'RED', 'OFF'], default: 'OFF' },
});

measurementSchema.index({ deviceId: 1, timestamp: -1 });
measurementSchema.index({ zone: 1, timestamp: -1 });

module.exports = mongoose.model('Measurement', measurementSchema);