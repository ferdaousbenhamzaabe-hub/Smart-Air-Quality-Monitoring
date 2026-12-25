const express = require('express')
const { auth, authorize } = require('../middleware/auth')

const {
  listUsers,
  updateUserRole,
  deleteUser,
} = require('../controllers/user.controller')

const router = express.Router()

// GET /api/users — Liste des utilisateurs (ADMIN)
router.get('/', auth, authorize('ADMIN'), listUsers)

// PATCH /api/users/:id/role — Modification du rôle (ADMIN)
router.patch('/:id/role', auth, authorize('ADMIN'), updateUserRole)

// PUT /api/users/:id/role — Compatibilité (ADMIN)
router.put('/:id/role', auth, authorize('ADMIN'), updateUserRole)

// DELETE /api/users/:id — Suppression d'un utilisateur (ADMIN)
router.delete('/:id', auth, authorize('ADMIN'), deleteUser)

module.exports = router
