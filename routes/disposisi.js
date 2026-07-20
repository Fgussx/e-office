const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const disposisiController = require('../controllers/disposisi.controller');

router.get('/disposisi', requireAuth, disposisiController.listDisposisi);
router.post('/disposisi', requireAuth, disposisiController.createDisposisi);
router.put('/disposisi/:id/baca', requireAuth, disposisiController.updateStatusBaca);
router.put('/disposisi/:id/catatan', requireAuth, disposisiController.addCatatan);

module.exports = router;
