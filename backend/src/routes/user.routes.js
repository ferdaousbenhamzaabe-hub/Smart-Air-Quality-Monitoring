
const express = require('express')
const { auth, authorize } = require('../middleware/auth')
const {
  listUsers,
  updateUserRole,
} = require('../controllers/user.controller')

const router = express.Router()

router.get('/', auth, authorize('ADMIN'), listUsers)
router.patch('/:id/role', auth, authorize('ADMIN'), updateUserRole)

module.exports = router
