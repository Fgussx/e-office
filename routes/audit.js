const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');

const auditController = require('../controllers/audit.controller');

router.get('/audit-logs', requireAuth, requireRole(['admin', 'pimpinan']), auditController.viewAuditLogs);
router.get('/audit-logs/export/csv', requireAuth, requireRole(['admin', 'pimpinan']), auditController.exportAuditLog);

module.exports = router;
