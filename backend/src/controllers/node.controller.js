
const ZoneSensor = require('../models/ZoneSensor');
const AuditLog = require('../models/AuditLog');
const { publishCommand } = require('../services/mqtt.service');

// GET /api/nodes
// USER : ses capteurs + ceux sans propriétaire
// ADMIN : tous les capteurs
async function listNodes(req, res) {
  try {
    const filter = req.user.role === 'ADMIN'
      ? {}
      : {
          $or: [
            { owner: req.user.userId },
            { owner: null },
          ],
        };

    const nodes = await ZoneSensor.find(filter)
      .sort({ zone: 1, deviceId: 1 });

    res.json(nodes);
  } catch (err) {
    console.error('[NODES] list error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// POST /api/nodes — ADMIN
async function createNode(req, res) {
  try {
    const { deviceId, name, zone, thresholds, owner } = req.body;

    if (!deviceId || !name || !zone) {
      return res.status(400).json({
        message: 'deviceId, name et zone sont requis',
      });
    }

    const exists = await ZoneSensor.findOne({ deviceId });

    if (exists) {
      return res.status(409).json({
        message: 'deviceId déjà utilisé',
      });
    }

    const node = await ZoneSensor.create({
      deviceId,
      name,
      zone,
      thresholds: thresholds || {},
      owner: owner || null,
    });

    await AuditLog.create({
      userId: req.user.userId,
      action: 'NODE_CREATE',
      target: node._id.toString(),
      details: { deviceId, zone },
      ip: req.ip,
    });

    res.status(201).json(node);
  } catch (err) {
    console.error('[NODES] create error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// PUT /api/nodes/:id — ADMIN
async function updateNode(req, res) {
  try {
    const { name, zone, thresholds, owner } = req.body;

    const node = await ZoneSensor.findByIdAndUpdate(
      req.params.id,
      { name, zone, thresholds, owner },
      { new: true, runValidators: true }
    );

    if (!node) {
      return res.status(404).json({
        message: 'Nœud introuvable',
      });
    }

    await AuditLog.create({
      userId: req.user.userId,
      action: 'NODE_UPDATE',
      target: node._id.toString(),
      details: { name, zone },
      ip: req.ip,
    });

    res.json(node);
  } catch (err) {
    console.error('[NODES] update error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// DELETE /api/nodes/:id — ADMIN
async function deleteNode(req, res) {
  try {
    const node = await ZoneSensor.findByIdAndDelete(req.params.id);

    if (!node) {
      return res.status(404).json({
        message: 'Nœud introuvable',
      });
    }

    await AuditLog.create({
      userId: req.user.userId,
      action: 'NODE_DELETE',
      target: req.params.id,
      details: { deviceId: node.deviceId },
      ip: req.ip,
    });

    res.json({ message: 'Nœud supprimé' });
  } catch (err) {
    console.error('[NODES] delete error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// POST /api/nodes/:id/command — ADMIN ou USER propriétaire
async function sendLedCommand(req, res) {
  try {
    const node = await ZoneSensor.findById(req.params.id);

    if (!node) {
      return res.status(404).json({
        message: 'Nœud introuvable',
      });
    }

    // USER : commande uniquement sur ses propres nœuds
    if (
      req.user.role !== 'ADMIN' &&
      String(node.owner) !== String(req.user.userId)
    ) {
      return res.status(403).json({
        message: 'Vous ne pouvez pas commander ce nœud',
      });
    }

    const { ledState } = req.body;
    const allowed = ['GREEN', 'AMBER', 'RED', 'OFF'];

    if (!allowed.includes(ledState)) {
      return res.status(400).json({
        message: `ledState invalide (${allowed.join(', ')})`,
      });
    }

    const published = publishCommand({
      deviceId: node.deviceId,
      ledState,
      timestamp: new Date().toISOString(),
    });

    if (!published) {
      return res.status(503).json({
        message: 'MQTT non connecté',
      });
    }

    node.ledState = ledState;
    await node.save();

    await AuditLog.create({
      userId: req.user.userId,
      action: 'COMMAND_LED_ALERT',
      target: node.deviceId,
      details: { ledState },
      ip: req.ip,
    });

    res.json({
      message: 'Commande publiée',
      deviceId: node.deviceId,
      ledState,
    });
  } catch (err) {
    console.error('[NODES] command error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = {
  listNodes,
  createNode,
  updateNode,
  deleteNode,
  sendLedCommand,
};
