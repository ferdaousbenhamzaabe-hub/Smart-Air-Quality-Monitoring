const express = require('express');
const { auth } = require('../middleware/auth');
const { listMeasurements, latestMeasurements } = require('../controllers/measurement.controller');

const router = express.Router();

router.get('/', auth, listMeasurements);
router.get('/latest', auth, latestMeasurements);

module.exports = router;
