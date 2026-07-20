const express = require('express');
const http = require('http');
require('dotenv').config();

const path = require('path');
const session = require('express-session');
const multer = require('multer');
const cookieParser = require('cookie-parser');

const routes = require('./routes');
const { initializeSocket } = require('./services/socket.service');
const { startSchedulers } = require('./services/automation.service');
const { i18nMiddleware } = require('./services/i18n.service');
const { securityHeaders, sanitizeInput, apiLimiter, authLimiter } = require('./middleware/security');

const app = express();
const server = http.createServer(app);

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(securityHeaders);
app.use(sanitizeInput);
app.use('/api/', apiLimiter);
app.use('/login', authLimiter);

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
    },
  })
);

app.use(i18nMiddleware);

const upload = multer({ dest: 'uploads/' });
app.use(upload.single('file'));

app.use(express.static(path.join(__dirname, 'public')));

initializeSocket(server);
startSchedulers();

app.use('/', routes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'eoffice-inalite' });
});

app.use((req, res) => {
  res.status(404).render('404', { title: 'Tidak ditemukan' });
});

app.use((err, req, res, next) => {
  console.error('[app error]', err);

  const message = err?.message ? String(err.message) : 'Terjadi kesalahan pada server.';
  res.status(err?.status || 500).render('404', {
    title: 'Terjadi kesalahan',
    message,
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`eoffice-inalite running on http://localhost:${PORT}`);
});
