const { supabase } = require('../config/supabase');
const { getOrSet } = require('../services/cache.service');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function getDashboard(req, res, next) {
  try {
    assertSupabaseConfigured();

    const userId = req.session.user.id;
    const userRole = req.session.user.role;

    let pendingDisposisiCount = 0;
    let pendingApprovalCount = 0;
    let recentActivity = [];

    if (userRole === 'staf' || userRole === 'pimpinan' || userRole === 'admin') {
      const { count: pendingDisposisi } = await supabase
        .from('disposisi')
        .select('id', { count: 'exact', head: true })
        .eq('id_penerima', userId)
        .eq('status_baca', 'belum');

      const { count: allDisposisi } = await supabase
        .from('disposisi')
        .select('id', { count: 'exact', head: true })
        .eq('id_penerima', userId);

      pendingDisposisiCount = pendingDisposisi || 0;
    }

    if (userRole === 'pimpinan' || userRole === 'admin') {
      const { count: pendingApproval } = await supabase
        .from('verifikasi_surat')
        .select('id', { count: 'exact', head: true })
        .eq('id_user_verifikator', userId)
        .eq('status_verifikasi', 'menunggu');

      pendingApprovalCount = pendingApproval || 0;
    }

    const cachedActivity = await getOrSet(
      `activity-${userId}`,
      async () => {
        const { data: suratMasuk } = await supabase
          .from('surat_masuk')
          .select('id, no_agenda, asal_surat, perihal, created_at')
          .order('created_at', { ascending: false })
          .limit(5);

        const { data: suratKeluar } = await supabase
          .from('surat_keluar')
          .select('id, no_surat, tujuan_surat, perihal, status_approval, created_at')
          .order('created_at', { ascending: false })
          .limit(5);

        return [
          ...(suratMasuk || []).map(s => ({
            type: 'masuk',
            id: s.id,
            label: `Surat Masuk: ${s.no_agenda}`,
            perihal: s.perihal,
            time: s.created_at,
          })),
          ...(suratKeluar || []).map(s => ({
            type: 'keluar',
            id: s.id,
            label: `Surat Keluar: ${s.no_surat}`,
            perihal: s.perihal,
            time: s.created_at,
          })),
        ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);
      },
      60
    );

    recentActivity = cachedActivity;

    res.render('dashboard/index', {
      title: 'Dashboard',
      userRole,
      pendingDisposisiCount,
      pendingApprovalCount,
      recentActivity,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
};
