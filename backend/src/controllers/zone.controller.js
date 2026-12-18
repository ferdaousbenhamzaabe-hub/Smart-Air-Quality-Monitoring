const Measurement = require('../models/Measurement');

// GET /api/zones/ranking?from=&to=
// Classement des zones de la plus saine à la plus polluée ($match + $group + $sort)
async function ranking(req, res) {
  try {
    const { from, to } = req.query;
    const match = {};
    if (from || to) {
      match.timestamp = {};
      if (from) match.timestamp.$gte = new Date(from);
      if (to) match.timestamp.$lte = new Date(to);
    }

    const pipeline = [
      ...(Object.keys(match).length ? [{ $match: match }] : []),
      {
        $group: {
          _id: '$zone',
          avgPm25: { $avg: '$pm25' },
          avgCo2: { $avg: '$co2' },
          avgTemperature: { $avg: '$temperature' },
          avgHumidity: { $avg: '$humidity' },
          sampleCount: { $sum: 1 },
          lastTimestamp: { $max: '$timestamp' },
        },
      },
      { $sort: { avgPm25: 1 } }, // du plus sain (PM2.5 bas) au plus pollué
    ];

    const raw = await Measurement.aggregate(pipeline);

    // Recommandation d'aération selon les moyennes
    const results = raw.map((z, idx) => {
      let recommendation = 'Qualité bonne : aucune action requise';
      if (z.avgPm25 > 35 || z.avgCo2 > 1200) {
        recommendation = 'Qualité mauvaise : aération renforcée immédiate et vérification de la ventilation';
      } else if (z.avgPm25 > 15 || z.avgCo2 > 800) {
        recommendation = 'Qualité moyenne : aération ponctuelle 10 min';
      }
      return {
        rank: idx + 1,
        zone: z._id,
        avgPm25: +z.avgPm25.toFixed(2),
        avgCo2: Math.round(z.avgCo2),
        avgTemperature: z.avgTemperature ? +z.avgTemperature.toFixed(2) : null,
        avgHumidity: z.avgHumidity ? +z.avgHumidity.toFixed(2) : null,
        sampleCount: z.sampleCount,
        lastTimestamp: z.lastTimestamp,
        recommendation,
      };
    });

    res.json(results);
  } catch (err) {
    console.error('[ZONES] ranking error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/zones/distribution?zone=Zone A
// Répartition par tranches de PM2.5 ($bucket)
async function distribution(req, res) {
  try {
    const { zone } = req.query;
    const match = zone ? { zone } : {};

    const pipeline = [
      ...(Object.keys(match).length ? [{ $match: match }] : []),
      {
        $bucket: {
          groupBy: '$pm25',
          boundaries: [0, 15, 35, 75, 150, 500],
          default: 'other',
          output: {
            count: { $sum: 1 },
            avgCo2: { $avg: '$co2' },
          },
        },
      },
    ];

    const raw = await Measurement.aggregate(pipeline);

    const labels = {
      0: '0–15 (bon)',
      15: '15–35 (moyen)',
      35: '35–75 (mauvais)',
      75: '75–150 (très mauvais)',
      150: '150–500 (critique)',
      other: 'other',
    };

    const results = raw.map((b) => ({
      bucket: b._id,
      label: labels[b._id] || String(b._id),
      count: b.count,
      avgCo2: b.avgCo2 ? Math.round(b.avgCo2) : null,
    }));

    res.json(results);
  } catch (err) {
    console.error('[ZONES] distribution error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// GET /api/zones/summary
// Synthèse multi-zones par zone et indexLevel ($match + $group)
async function summary(req, res) {
  try {
    const { from } = req.query;
    const match = {};
    if (from) match.timestamp = { $gte: new Date(from) };

    const pipeline = [
      ...(Object.keys(match).length ? [{ $match: match }] : []),
      {
        $group: {
          _id: { zone: '$zone', indexLevel: '$indexLevel' },
          count: { $sum: 1 },
          avgPm25: { $avg: '$pm25' },
          avgCo2: { $avg: '$co2' },
        },
      },
      { $sort: { '_id.zone': 1, '_id.indexLevel': 1 } },
    ];

    const raw = await Measurement.aggregate(pipeline);
    const results = raw.map((r) => ({
      zone: r._id.zone,
      indexLevel: r._id.indexLevel,
      count: r.count,
      avgPm25: +r.avgPm25.toFixed(2),
      avgCo2: Math.round(r.avgCo2),
    }));

    res.json(results);
  } catch (err) {
    console.error('[ZONES] summary error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { ranking, distribution, summary };