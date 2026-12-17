const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, index: true },
  zone: { type: String, required: true },
  type: { type: String, enum: ['OFFLINE', 'AIR_QUALITY', 'VENTILATION_NEEDED'], required: true },
  severity: { type: String, enum: ['bon', 'moyen', 'mauvais'], required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  acknowledged: { type: Boolean, default: false },
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  acknowledgedAt: { type: Date, default: null },
});

alertSchema.index({ deviceId: 1, timestamp: -1 });
alertSchema.index({ acknowledged: 1, timestamp: -1 });

module.exports = mongoose.model('Alert', alertSchema);