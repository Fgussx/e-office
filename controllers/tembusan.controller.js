const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function listTembusan(req, res, next) {
  try {
    assertSupabaseConfigured();

    const userId = req.session.user.id;
    const jenisFilter = req.query.jenis || null;

    let query = supabase
      .from('tembusan')
      .select('id, jenis_surat, id_surat, status_baca, created_at')
      .eq('id_user_penerima', userId)
      .order('created_at', { ascending: false });

    if (jenisFilter && ['masuk', 'keluar'].includes(jenisFilter)) {
      query = query.eq('jenis_surat', jenisFilter);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.render('tembusan/index', {
      title: 'Tembusan Saya',
      tembusan: data || [],
      jenisFilter,
      unreadCount: (data || []).filter(t => t.status_baca === 'belum').length,
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatusBaca(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);

    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const { error } = await supabase
      .from('tembusan')
      .update({ status_baca: 'sudah' })
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listTembusan,
  updateStatusBaca,
};
