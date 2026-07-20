const { getReportingSummary, getStatusDistribution, getTopCategories, getUserActivity } = require('../services/reporting.service');

async function getBIDashboard(req, res, next) {
  try {
    const userRole = req.session.user?.role;

    if (!['admin', 'pimpinan'].includes(userRole)) {
      return res.status(403).render('404', { title: 'Akses Ditolak' });
    }

    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const dateFrom = thirtyDaysAgo.toISOString();
    const dateTo = today.toISOString();

    const [summary, distribution, topCats, activity] = await Promise.all([
      getReportingSummary(dateFrom, dateTo),
      getStatusDistribution(dateFrom, dateTo),
      getTopCategories(dateFrom, dateTo, 5),
      getUserActivity(dateFrom, dateTo, 10),
    ]);

    res.render('reporting/dashboard', {
      title: 'BI Dashboard - Laporan Analitik',
      summary,
      distribution,
      topCategories: topCats,
      recentActivity: activity,
      dateFrom: thirtyDaysAgo.toLocaleDateString('id-ID'),
      dateTo: today.toLocaleDateString('id-ID'),
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getBIDashboard,
};
