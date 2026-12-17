const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const {
  listNodes, createNode, updateNode, deleteNode, sendLedCommand,
} = require('../controllers/node.controller');

const router = express.Router();

router.get('/', auth, listNodes);
router.post('/', auth, authorize('ADMIN'), createNode);
router.put('/:id', auth, authorize('ADMIN'), updateNode);
router.delete('/:id', auth, authorize('ADMIN'), deleteNode);
router.post('/:id/command', auth, sendLedCommand);

module.exports = router;