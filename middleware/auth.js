function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  return res.redirect('/login');
}

function requireRole(roles) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.redirect('/login');
    }
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render('404', { title: 'Akses Ditolak', message: 'Anda tidak memiliki izin untuk mengakses halaman ini.' });
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
