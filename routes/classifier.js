const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { suggestCategoryForSurat } = require('../services/classifier.service');

router.post('/api/classify-surat', requireAuth, async (req, res, next) => {
  try {
    const { perihal, asal, jenis } = req.body;

    if (!perihal || !asal) {
      return res.status(400).json({ error: 'perihal dan asal wajib diisi' });
    }

    const result = await suggestCategoryForSurat(null, perihal, asal, jenis || 'masuk');

    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
