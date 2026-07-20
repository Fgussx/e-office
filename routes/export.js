const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const exportController = require('../controllers/export.controller');

router.get('/export/surat-masuk/pdf', requireAuth, exportController.exportSuratMasuk);
router.get('/export/surat-keluar/pdf', requireAuth, exportController.exportSuratKeluar);

module.exports = router;
