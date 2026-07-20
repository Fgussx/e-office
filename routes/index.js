const express = require('express');

const router = express.Router();

const kategoriRoutes = require('./kategori_surat');
const suratMasukRoutes = require('./surat_masuk');
const suratKeluarRoutes = require('./surat_keluar');
const disposisiRoutes = require('./disposisi');
const tembusanRoutes = require('./tembusan');
const dashboardRoutes = require('./dashboard');
const authRoutes = require('./auth');
const usersRoutes = require('./users');
const analyticsRoutes = require('./analytics');
const smartRoutes = require('./smart');
const searchRoutes = require('./search');
const exportRoutes = require('./export');
const classifierRoutes = require('./classifier');
const auditRoutes = require('./audit');
const reportingRoutes = require('./reporting');

router.get('/', (req, res) => {
  res.render('index', {
    title: 'E-Office Inalite',
    message: 'Selamat datang di E-Office Inalite. Login untuk melanjutkan.',
    session: req.session,
  });
});

router.get('/set-lang/:lang', (req, res) => {
  const lang = req.params.lang === 'en' ? 'en' : 'id';
  if (req.session.user) req.session.user.lang = lang;
  res.cookie('lang', lang, { maxAge: 365 * 24 * 60 * 60 * 1000 });
  res.redirect(req.get('Referer') || '/');
});

router.use('/', authRoutes);
router.use('/', usersRoutes);
router.use('/', kategoriRoutes);
router.use('/', suratMasukRoutes);
router.use('/', suratKeluarRoutes);
router.use('/', disposisiRoutes);
router.use('/', tembusanRoutes);
router.use('/', dashboardRoutes);
router.use('/', analyticsRoutes);
router.use('/', smartRoutes);
router.use('/', searchRoutes);
router.use('/', exportRoutes);
router.use('/', classifierRoutes);
router.use('/', auditRoutes);
router.use('/', reportingRoutes);

module.exports = router;

