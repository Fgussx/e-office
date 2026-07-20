const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const searchController = require('../controllers/search.controller');

router.get('/search', requireAuth, searchController.searchPage);
router.get('/api/search', requireAuth, searchController.search);

module.exports = router;
