const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const { listAudit } = require('../controllers/audit.controller');

const router = express.Router();

router.get('/', auth, authorize('ADMIN'), listAudit);

module.exports = router;