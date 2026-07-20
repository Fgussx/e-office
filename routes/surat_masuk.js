const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const suratMasukController = require('../controllers/surat_masuk.controller');

router.get('/surat-masuk', requireAuth, suratMasukController.listSuratMasuk);
router.get('/surat-masuk/tambah', requireAuth, suratMasukController.createFormSuratMasuk);
router.post('/surat-masuk', requireAuth, suratMasukController.createSuratMasuk);
router.get('/surat-masuk/:id', requireAuth, suratMasukController.showSuratMasuk);
router.post('/surat-masuk/:id/status', requireAuth, suratMasukController.updateStatusDisposisi);

module.exports = router;
