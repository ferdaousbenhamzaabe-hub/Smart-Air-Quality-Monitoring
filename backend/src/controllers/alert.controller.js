const Alert = require('../models/Alert');
const AuditLog = require('../models/AuditLog');

// GET /api/alerts?acknowledged=&deviceId=&zone=&limit=
async function listAlerts(req, res) {
  try {
    const { acknowledged, deviceId, zone } = req.query;
    const filter = {};
    if (acknowledged === 'true') filter.acknowledged = true;
    if (acknowledged === 'false') filter.acknowledged = false;
    if (deviceId) filter.deviceId = deviceId;
    if (zone) filter.zone = zone;

    const limit = Math.min(parseInt(req.query.limit || '200', 10), 1000);
    const items = await Alert.find(filter).sort({ timestamp: -1 }).limit(limit);
    res.json(items);
  } catch (err) {
    console.error('[ALERTS] list error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// PUT /api/alerts/:id/ack — ADMIN
async function ackAlert(req, res) {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) return res.status(404).json({ message: 'Alerte introuvable' });
    if (alert.acknowledged) {
      return res.status(409).json({ message: 'Alerte déjà acquittée' });
    }

    alert.acknowledged = true;
    alert.acknowledgedBy = req.user.userId;
    alert.acknowledgedAt = new Date();
    await alert.save();

    await AuditLog.create({
      userId: req.user.userId,
      action: 'ACK_ALERT',
      target: alert._id.toString(),
      details: { deviceId: alert.deviceId, type: alert.type },
      ip: req.ip,
    });

    res.json(alert);
  } catch (err) {
    console.error('[ALERTS] ack error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { listAlerts, ackAlert };