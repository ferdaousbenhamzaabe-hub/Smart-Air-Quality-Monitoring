
const mongoose = require('mongoose')
const User = require('../models/User')
const AuditLog = require('../models/AuditLog')

// GET /api/users — ADMIN uniquement
async function listUsers(req, res) {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean()

    res.json(users)
  } catch (err) {
    console.error('[USERS] list error:', err)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

// PATCH /api/users/:id/role — ADMIN uniquement
async function updateUserRole(req, res) {
  try {
    const { id } = req.params
    const { role } = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Identifiant utilisateur invalide' })
    }

    if (!['ADMIN', 'USER'].includes(role)) {
      return res.status(400).json({ message: 'Rôle invalide' })
    }

    // Un administrateur ne peut pas modifier son propre rôle.
    if (id === String(req.user.userId)) {
      return res.status(403).json({
        message: 'Vous ne pouvez pas modifier votre propre rôle',
      })
    }

    const user = await User.findById(id)

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' })
    }

    const oldRole = user.role

    if (oldRole === role) {
      return res.json({
        message: 'Le rôle est déjà attribué',
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
        },
      })
    }

    // Empêcher de retirer le rôle du dernier administrateur.
    if (oldRole === 'ADMIN' && role === 'USER') {
      const adminCount = await User.countDocuments({ role: 'ADMIN' })

      if (adminCount <= 1) {
        return res.status(400).json({
          message: 'Impossible de rétrograder le dernier administrateur',
        })
      }
    }

    user.role = role
    await user.save()

    await AuditLog.create({
      userId: req.user.userId,
      action: 'UPDATE_USER_ROLE',
      target: user._id.toString(),
      details: {
        email: user.email,
        oldRole,
        newRole: role,
      },
      ip: req.ip,
    })

    res.json({
      message: 'Rôle utilisateur modifié avec succès',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    })
  } catch (err) {
    console.error('[USERS] update role error:', err)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

module.exports = { listUsers, updateUserRole }
