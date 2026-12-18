const AuditLog = require('../models/AuditLog');

// GET /api/audit?userId=&action=&limit= — ADMIN uniquement
async function listAudit(req, res) {
  try {
    const { userId, action } = req.query;
    const filter = {};
    if (userId) filter.userId = userId;
    if (action) filter.action = action;

    const limit = Math.min(parseInt(req.query.limit || '200', 10), 1000);
    const items = await AuditLog.find(filter).sort({ timestamp: -1 }).limit(limit);
    res.json(items);
  } catch (err) {
    console.error('[AUDIT] list error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { listAudit };