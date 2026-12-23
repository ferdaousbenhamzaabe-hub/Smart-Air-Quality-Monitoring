const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// GET /api/users — ADMIN uniquement
// Retourne id, name, email, role, createdAt — jamais passwordHash
async function listUsers(req, res) {
  try {
    const users = await User.find({})
      .select('_id name email role createdAt')
      .sort({ createdAt: 1 });
    res.json(users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    })));
  } catch (err) {
    console.error('[USERS] list error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// PUT /api/users/:id/role — ADMIN uniquement
async function updateUserRole(req, res) {
  try {
    const { role } = req.body;
    const allowed = ['ADMIN', 'USER'];
    if (!allowed.includes(role)) {
      return res.status(400).json({ message: `Rôle invalide (${allowed.join(', ')})` });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

    const previousRole = user.role;
    user.role = role;
    await user.save();

    await AuditLog.create({
      userId: req.user.userId,
      action: 'USER_ROLE_UPDATE',
      target: user._id.toString(),
      details: { email: user.email, previousRole, newRole: role },
      ip: req.ip,
    });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    });
  } catch (err) {
    console.error('[USERS] role update error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// DELETE /api/users/:id — ADMIN uniquement
async function deleteUser(req, res) {
  try {
    if (String(req.params.id) === String(req.user.userId)) {
      return res.status(400).json({ message: 'Impossible de supprimer votre propre compte' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });

    if (user.role === 'ADMIN') {
      const adminCount = await User.countDocuments({ role: 'ADMIN' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Impossible de supprimer le dernier ADMIN' });
      }
    }

    await User.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      userId: req.user.userId,
      action: 'USER_DELETE',
      target: req.params.id,
      details: { email: user.email, role: user.role },
      ip: req.ip,
    });

    res.json({ message: 'Utilisateur supprimé' });
  } catch (err) {
    console.error('[USERS] delete error:', err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = { listUsers, updateUserRole, deleteUser };