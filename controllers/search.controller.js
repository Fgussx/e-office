const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function searchPage(req, res) {
  try {
    res.render('search/index', {
      title: 'Pencarian Surat',
      results: { masuk: [], keluar: [] },
      query: '',
      type: 'all',
      status: null,
      dateFrom: null,
      dateTo: null,
      totalResults: 0,
      session: req.session,
    });
  } catch (err) {
    console.error('Search page error:', err);
    res.status(500).render('404', { title: 'Error', message: err.message });
  }
}

async function search(req, res, next) {
  try {
    assertSupabaseConfigured();

    const query = (req.query.q || '').trim().toLowerCase();
    const type = req.query.type || 'all';
    const status = req.query.status || null;
    const dateFrom = req.query.dateFrom || null;
    const dateTo = req.query.dateTo || null;

    if (!query) {
      return res.render('search/index', {
        title: 'Pencarian Surat',
        results: [],
        query,
        session: req.session,
      });
    }

    const results = { masuk: [], keluar: [] };

    if (type === 'all' || type === 'masuk') {
      let qBuilder = supabase
        .from('surat_masuk')
        .select('id, no_agenda, asal_surat, perihal, tanggal_diterima, status_disposisi, created_at');

      if (query) {
        qBuilder = qBuilder.or(`no_agenda.ilike.%${query}%,asal_surat.ilike.%${query}%,perihal.ilike.%${query}%`);
      }

      if (status) {
        qBuilder = qBuilder.eq('status_disposisi', status);
      }

      if (dateFrom) {
        qBuilder = qBuilder.gte('tanggal_diterima', dateFrom);
      }

      if (dateTo) {
        qBuilder = qBuilder.lte('tanggal_diterima', dateTo);
      }

      const { data: masuk, error: masukError } = await qBuilder
        .order('created_at', { ascending: false })
        .limit(20);

      if (masukError) throw masukError;
      results.masuk = masuk || [];
    }

    if (type === 'all' || type === 'keluar') {
      let qBuilder = supabase
        .from('surat_keluar')
        .select('id, no_surat, tujuan_surat, perihal, tanggal_surat, status_approval, created_at');

      if (query) {
        qBuilder = qBuilder.or(`no_surat.ilike.%${query}%,tujuan_surat.ilike.%${query}%,perihal.ilike.%${query}%`);
      }

      if (status) {
        qBuilder = qBuilder.eq('status_approval', status);
      }

      if (dateFrom) {
        qBuilder = qBuilder.gte('tanggal_surat', dateFrom);
      }

      if (dateTo) {
        qBuilder = qBuilder.lte('tanggal_surat', dateTo);
      }

      const { data: keluar, error: keluarError } = await qBuilder
        .order('created_at', { ascending: false })
        .limit(20);

      if (keluarError) throw keluarError;
      results.keluar = keluar || [];
    }

    res.render('search/index', {
      title: 'Pencarian Surat',
      results,
      query,
      type,
      status,
      dateFrom,
      dateTo,
      totalResults: results.masuk.length + results.keluar.length,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  searchPage,
  search,
};
