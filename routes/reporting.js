const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');

const reportingController = require('../controllers/reporting.controller');

router.get('/bi-dashboard', requireAuth, requireRole(['admin', 'pimpinan']), reportingController.getBIDashboard);

module.exports = router;
