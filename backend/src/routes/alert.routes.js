const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const { listAlerts, ackAlert } = require('../controllers/alert.controller');

const router = express.Router();

router.get('/', auth, listAlerts);
router.put('/:id/ack', auth, authorize('ADMIN'), ackAlert);

module.exports = router;