const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const analyticsController = require('../controllers/analytics.controller');

router.get('/analytics', requireAuth, analyticsController.getAnalytics);

module.exports = router;
