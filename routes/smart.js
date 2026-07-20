const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const smartController = require('../controllers/smart.controller');

router.get('/api/smart/disposisi/:suratId/suggestions', requireAuth, smartController.getSuggestedRecipients);

module.exports = router;
