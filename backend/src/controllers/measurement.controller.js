const Measurement = require('../models/Measurement');

async function listMeasurements(req, res) {
  try {
    const { from, to, deviceId, zone, source } = req.query;
    const filter = {};
    if (deviceId) filter.deviceId = deviceId;
    if (zone) filter.zone = zone;
    if (source && ['real', 'simulated'].includes(source)) filter.source = source;
    if (from || to) {
      filter.timestamp = {};
      if (from) filter.timestamp.$gte = new Date(from);
      if (to) filter.timestamp.$lte = new Date(to);
    }
    const requestedLimit = parseInt(req.query.limit || '500', 10);
    const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(requestedLimit, 2000)) : 500;
    const items = await Measurement.find(filter).sort({ timestamp: -1 }).limit(limit);
    res.json(items);
  } catch (err) {
    console.error('[MEASUREMENTS] list error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

async function latestMeasurements(req, res) {
  try {
    const pipeline = [
      { $sort: { timestamp: -1 } },
      { $group: {
        _id: '$deviceId',
        zone: { $first: '$zone' },
        timestamp: { $first: '$timestamp' },
        source: { $first: '$source' },
        temperature: { $first: '$temperature' },
        humidity: { $first: '$humidity' },
        pm25: { $first: '$pm25' },
        co2: { $first: '$co2' },
        mq135Raw: { $first: '$mq135Raw' },
        gasDetected: { $first: '$gasDetected' },
        indexLevel: { $first: '$indexLevel' },
        ledState: { $first: '$ledState' },
      } },
      { $sort: { zone: 1 } },
    ];
    const items = await Measurement.aggregate(pipeline);
    res.json(items);
  } catch (err) {
    console.error('[MEASUREMENTS] latest error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { listMeasurements, latestMeasurements };
