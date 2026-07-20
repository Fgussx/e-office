const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function getAnalytics(req, res, next) {
  try {
    assertSupabaseConfigured();

    const userId = req.session.user.id;
    const userRole = req.session.user.role;

    const stats = {};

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

      stats.disposisiPending = pendingDisposisi || 0;
      stats.disposisiTotal = allDisposisi || 0;
      stats.disposisiReadRate = allDisposisi > 0 ? Math.round(((allDisposisi - pendingDisposisi) / allDisposisi) * 100) : 0;
    }

    if (userRole === 'pimpinan' || userRole === 'admin') {
      const { count: pendingApproval } = await supabase
        .from('verifikasi_surat')
        .select('id', { count: 'exact', head: true })
        .eq('id_user_verifikator', userId)
        .eq('status_verifikasi', 'menunggu');

      const { count: allApproval } = await supabase
        .from('verifikasi_surat')
        .select('id', { count: 'exact', head: true })
        .eq('id_user_verifikator', userId);

      stats.approvalPending = pendingApproval || 0;
      stats.approvalTotal = allApproval || 0;
      stats.approvalRate = allApproval > 0 ? Math.round((pendingApproval / allApproval) * 100) : 0;
    }

    const { count: suratMasukBulanIni } = await supabase
      .from('surat_masuk')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date(new Date().setDate(1)).toISOString());

    const { count: suratKeluarBulanIni } = await supabase
      .from('surat_keluar')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date(new Date().setDate(1)).toISOString());

    const { count: suratMasukTotal } = await supabase
      .from('surat_masuk')
      .select('id', { count: 'exact', head: true });

    const { count: suratKeluarTotal } = await supabase
      .from('surat_keluar')
      .select('id', { count: 'exact', head: true });

    stats.suratMasukBulanIni = suratMasukBulanIni || 0;
    stats.suratKeluarBulanIni = suratKeluarBulanIni || 0;
    stats.suratMasukTotal = suratMasukTotal || 0;
    stats.suratKeluarTotal = suratKeluarTotal || 0;

    const { data: disposisiByStatus } = await supabase
      .from('disposisi')
      .select('status_baca')
      .eq('id_penerima', userId);

    const disposisiChart = {
      belum: (disposisiByStatus || []).filter(d => d.status_baca === 'belum').length,
      sudah: (disposisiByStatus || []).filter(d => d.status_baca === 'sudah').length,
    };

    const { data: suratByMonth } = await supabase
      .from('surat_masuk')
      .select('created_at')
      .gte('created_at', new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString());

    const monthlyChart = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = monthNames[d.getMonth()];
      monthlyChart[key] = 0;
    }

    (suratByMonth || []).forEach(s => {
      const d = new Date(s.created_at);
      const key = monthNames[d.getMonth()];
      if (monthlyChart[key] !== undefined) monthlyChart[key]++;
    });

    res.render('analytics/index', {
      title: 'Analytics Dashboard',
      stats,
      disposisiChart,
      monthlyChart,
      userRole,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAnalytics,
};
