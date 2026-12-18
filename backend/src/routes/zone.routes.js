const express = require('express');
const { auth } = require('../middleware/auth');
const { ranking, distribution, summary } = require('../controllers/zone.controller');

const router = express.Router();

router.get('/ranking', auth, ranking);
router.get('/distribution', auth, distribution);
router.get('/summary', auth, summary);

module.exports = router;