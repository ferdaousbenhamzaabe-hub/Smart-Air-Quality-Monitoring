const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const { listUsers, updateUserRole, deleteUser } = require('../controllers/user.controller');

const router = express.Router();

router.get('/', auth, authorize('ADMIN'), listUsers);
router.put('/:id/role', auth, authorize('ADMIN'), updateUserRole);
router.delete('/:id', auth, authorize('ADMIN'), deleteUser);

module.exports = router;