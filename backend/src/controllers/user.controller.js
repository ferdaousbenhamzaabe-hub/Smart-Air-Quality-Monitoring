const mongoose = require('mongoose')
const User = require('../models/User')
const AuditLog = require('../models/AuditLog')

// GET /api/users — ADMIN uniquement
async function listUsers(req, res) {
try {
const users = await User.find({})
.select('_id name email role createdAt')
.sort({ createdAt: -1 })
.lean()

res.json(users.map((u) => ({
id: u._id,
_id: u._id,
name: u.name,
email: u.email,
role: u.role,
createdAt: u.createdAt,
})))
} catch (err) {
console.error('[USERS] list error:', err)
res.status(500).json({ message: 'Erreur serveur' })
}
}

// PATCH / PUT /api/users/:id/role — ADMIN uniquement
async function updateUserRole(req, res) {
try {
const { id } = req.params
const { role } = req.body

if (!mongoose.isValidObjectId(id)) {
return res.status(400).json({ message: 'Identifiant utilisateur invalide' })
}

if (!['ADMIN', 'USER'].includes(role)) {
return res.status(400).json({ message: 'Rôle invalide (ADMIN ou USER)' })
}

if (String(id) === String(req.user.userId)) {
return res.status(403).json({
message: 'Vous ne pouvez pas modifier votre propre rôle',
})
}

const user = await User.findById(id)
if (!user) {
return res.status(404).json({ message: 'Utilisateur introuvable' })
}

const previousRole = user.role

if (previousRole === role) {
return res.json({
message: 'Le rôle est déjà attribué',
id: user._id,
_id: user._id,
name: user.name,
email: user.email,
role: user.role,
createdAt: user.createdAt,
})
}

if (previousRole === 'ADMIN' && role === 'USER') {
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
action: 'USER_ROLE_UPDATE',
target: user._id.toString(),
details: {
email: user.email,
previousRole,
newRole: role,
},
ip: req.ip,
})

res.json({
message: 'Rôle utilisateur modifié avec succès',
id: user._id,
_id: user._id,
name: user.name,
email: user.email,
role: user.role,
createdAt: user.createdAt,
})
} catch (err) {
console.error('[USERS] update role error:', err)
res.status(500).json({ message: 'Erreur serveur' })
}
}

// DELETE /api/users/:id — ADMIN uniquement
async function deleteUser(req, res) {
try {
const { id } = req.params

if (!mongoose.isValidObjectId(id)) {
return res.status(400).json({ message: 'Identifiant utilisateur invalide' })
}

if (String(id) === String(req.user.userId)) {
return res.status(400).json({
message: 'Impossible de supprimer votre propre compte',
})
}

const user = await User.findById(id)
if (!user) {
return res.status(404).json({ message: 'Utilisateur introuvable' })
}

if (user.role === 'ADMIN') {
const adminCount = await User.countDocuments({ role: 'ADMIN' })
if (adminCount <= 1) {
return res.status(400).json({
message: 'Impossible de supprimer le dernier administrateur',
})
}
}

await User.findByIdAndDelete(id)

await AuditLog.create({
userId: req.user.userId,
action: 'USER_DELETE',
target: id,
details: {
email: user.email,
role: user.role,
},
ip: req.ip,
})

res.json({ message: 'Utilisateur supprimé' })
} catch (err) {
console.error('[USERS] delete error:', err)
res.status(500).json({ message: 'Erreur serveur' })
}
}

module.exports = { listUsers, updateUserRole, deleteUser }
