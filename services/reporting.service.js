const { supabase } = require('../config/supabase');

async function getReportingSummary(dateFrom, dateTo) {
  try {
    const queries = await Promise.all([
      supabase
        .from('surat_masuk')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', dateFrom)
        .lte('created_at', dateTo),
      supabase
        .from('surat_keluar')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', dateFrom)
        .lte('created_at', dateTo),
      supabase
        .from('surat_keluar')
        .select('id', { count: 'exact', head: true })
        .eq('status_approval', 'disetujui')
        .gte('created_at', dateFrom)
        .lte('created_at', dateTo),
      supabase
        .from('disposisi')
        .select('id', { count: 'exact', head: true })
        .gte('tanggal_disposisi', dateFrom)
        .lte('tanggal_disposisi', dateTo),
    ]);

    return {
      suratMasuk: queries[0].count || 0,
      suratKeluar: queries[1].count || 0,
      suratDisetujui: queries[2].count || 0,
      totalDisposisi: queries[3].count || 0,
    };
  } catch (err) {
    console.error('Reporting summary error:', err);
    return null;
  }
}

async function getStatusDistribution(dateFrom, dateTo) {
  try {
    const { data: masuk } = await supabase
      .from('surat_masuk')
      .select('status_disposisi')
      .gte('created_at', dateFrom)
      .lte('created_at', dateTo);

    const { data: keluar } = await supabase
      .from('surat_keluar')
      .select('status_approval')
      .gte('created_at', dateFrom)
      .lte('created_at', dateTo);

    const disposisiCount = (masuk || []).filter(s => s.status_disposisi === 'sudah').length;
    const approvalCount = (keluar || []).filter(s => s.status_approval === 'disetujui').length;

    return {
      disposisiRate: masuk?.length ? Math.round((disposisiCount / masuk.length) * 100) : 0,
      approvalRate: keluar?.length ? Math.round((approvalCount / keluar.length) * 100) : 0,
    };
  } catch (err) {
    console.error('Status distribution error:', err);
    return null;
  }
}

async function getTopCategories(dateFrom, dateTo, limit = 5) {
  try {
    const { data } = await supabase
      .from('surat_masuk')
      .select('id_kategori')
      .gte('created_at', dateFrom)
      .lte('created_at', dateTo);

    const { data: categories } = await supabase
      .from('kategori_surat')
      .select('id, kode_kategori, nama_kategori');

    const categoryCount = {};
    (data || []).forEach(s => {
      categoryCount[s.id_kategori] = (categoryCount[s.id_kategori] || 0) + 1;
    });

    const sorted = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([catId, count]) => {
        const cat = categories?.find(c => c.id === parseInt(catId));
        return {
          category: cat?.nama_kategori || 'Unknown',
          count,
        };
      });

    return sorted;
  } catch (err) {
    console.error('Top categories error:', err);
    return [];
  }
}

async function getUserActivity(dateFrom, dateTo, limit = 10) {
  try {
    const { data } = await supabase
      .from('audit_logs')
      .select('user_id, action, resource, timestamp')
      .gte('timestamp', dateFrom)
      .lte('timestamp', dateTo)
      .order('timestamp', { ascending: false })
      .limit(limit);

    return data || [];
  } catch (err) {
    console.error('User activity error:', err);
    return [];
  }
}

module.exports = {
  getReportingSummary,
  getStatusDistribution,
  getTopCategories,
  getUserActivity,
};
