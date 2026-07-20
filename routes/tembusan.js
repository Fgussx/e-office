const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const tembusanController = require('../controllers/tembusan.controller');

router.get('/tembusan', requireAuth, tembusanController.listTembusan);
router.put('/tembusan/:id/baca', requireAuth, tembusanController.updateStatusBaca);

module.exports = router;
