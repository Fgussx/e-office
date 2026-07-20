const { supabase } = require('../config/supabase');

async function logActivity(userId, action, resource, resourceId, details = null, status = 'success') {
  try {
    const { error } = await supabase
      .from('audit_logs')
      .insert([{
        user_id: userId,
        action,
        resource,
        resource_id: resourceId,
        details,
        status,
        timestamp: new Date().toISOString(),
        ip_address: null,
        user_agent: null,
      }]);

    if (error) console.error('Audit log error:', error);
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

async function getAuditLog(filters = {}) {
  try {
    let query = supabase
      .from('audit_logs')
      .select('*')
      .order('timestamp', { ascending: false });

    if (filters.userId) {
      query = query.eq('user_id', filters.userId);
    }

    if (filters.resource) {
      query = query.eq('resource', filters.resource);
    }

    if (filters.action) {
      query = query.eq('action', filters.action);
    }

    if (filters.dateFrom) {
      query = query.gte('timestamp', filters.dateFrom);
    }

    if (filters.dateTo) {
      query = query.lte('timestamp', filters.dateTo);
    }

    const { data, error } = await query.limit(1000);

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Failed to fetch audit logs:', err);
    return [];
  }
}

module.exports = {
  logActivity,
  getAuditLog,
};
