const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');

const suratKeluarController = require('../controllers/surat_keluar.controller');

router.get('/surat-keluar', requireAuth, suratKeluarController.listSuratKeluar);
router.get('/surat-keluar/tambah', requireAuth, suratKeluarController.createFormSuratKeluar);
router.post('/surat-keluar', requireAuth, suratKeluarController.createSuratKeluar);
router.get('/surat-keluar/:id', requireAuth, suratKeluarController.showSuratKeluar);
router.post('/surat-keluar/:id/approval', requireAuth, requireRole(['pimpinan', 'admin']), suratKeluarController.updateApprovalStatus);

module.exports = router;
