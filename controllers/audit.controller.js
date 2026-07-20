const { supabase } = require('../config/supabase');
const { getAuditLog } = require('../services/audit.service');

async function viewAuditLogs(req, res, next) {
  try {
    const userRole = req.session.user?.role;

    if (!['admin', 'pimpinan'].includes(userRole)) {
      return res.status(403).render('404', { title: 'Akses Ditolak' });
    }

    const userId = req.query.userId || null;
    const resource = req.query.resource || null;
    const action = req.query.action || null;
    const dateFrom = req.query.dateFrom || null;
    const dateTo = req.query.dateTo || null;

    const filters = { userId, resource, action, dateFrom, dateTo };
    const logs = await getAuditLog(filters);

    res.render('audit/index', {
      title: 'Audit Log - Laporan Aktivitas',
      logs,
      filters,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function exportAuditLog(req, res, next) {
  try {
    const userRole = req.session.user?.role;

    if (!['admin', 'pimpinan'].includes(userRole)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const dateFrom = req.query.dateFrom || null;
    const dateTo = req.query.dateTo || null;

    const logs = await getAuditLog({ dateFrom, dateTo });

    const csv = [
      ['User ID', 'Action', 'Resource', 'Resource ID', 'Status', 'Timestamp'].join(','),
      ...logs.map(log => [
        log.user_id,
        log.action,
        log.resource,
        log.resource_id,
        log.status,
        new Date(log.timestamp).toLocaleString('id-ID'),
      ].join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="audit-logs.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  viewAuditLogs,
  exportAuditLog,
};
