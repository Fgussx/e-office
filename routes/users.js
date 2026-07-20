const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');

const usersController = require('../controllers/users.controller');

router.get('/users', requireAuth, requireRole(['admin']), usersController.listUsers);
router.get('/users/tambah', requireAuth, requireRole(['admin']), usersController.createFormUser);
router.post('/users', requireAuth, requireRole(['admin']), usersController.createUser);
router.post('/users/:id/delete', requireAuth, requireRole(['admin']), usersController.deleteUser);

module.exports = router;
