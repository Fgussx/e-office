const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi. Set SUPABASE_URL dan SUPABASE_ANON_KEY.');
    err.status = 500;
    throw err;
  }
}

async function listSuratMasuk(req, res, next) {
  try {
    assertSupabaseConfigured();

    const statusFilter = req.query.status || null;
    let query = supabase
      .from('surat_masuk')
      .select('id, no_agenda, no_surat, asal_surat, perihal, tanggal_diterima, status_disposisi, created_at, id_kategori')
      .order('created_at', { ascending: false });

    if (statusFilter && ['belum', 'sudah'].includes(statusFilter)) {
      query = query.eq('status_disposisi', statusFilter);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.render('surat_masuk/index', {
      title: 'Surat Masuk',
      surat: data || [],
      statusFilter,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function createFormSuratMasuk(req, res, next) {
  try {
    assertSupabaseConfigured();

    const { data: kategori, error } = await supabase
      .from('kategori_surat')
      .select('id, nama_kategori, kode_kategori')
      .order('nama_kategori', { ascending: true });

    if (error) throw error;

    res.render('surat_masuk/create', {
      title: 'Buat Surat Masuk',
      kategori: kategori || [],
      error: null,
      form: { no_agenda: '', no_surat: '', asal_surat: '', perihal: '', tanggal_surat: '', tanggal_diterima: '', id_kategori: '' },
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function createSuratMasuk(req, res, next) {
  try {
    assertSupabaseConfigured();

    const no_agenda = (req.body.no_agenda || '').trim();
    const no_surat = (req.body.no_surat || '').trim();
    const asal_surat = (req.body.asal_surat || '').trim();
    const perihal = (req.body.perihal || '').trim();
    const tanggal_surat = req.body.tanggal_surat ? new Date(req.body.tanggal_surat).toISOString().split('T')[0] : null;
    const tanggal_diterima = req.body.tanggal_diterima ? new Date(req.body.tanggal_diterima).toISOString().split('T')[0] : null;
    const id_kategori = parseInt(req.body.id_kategori, 10);
    const file_url = req.body.file_url || '/uploads/default.pdf';

    if (!no_agenda || !no_surat || !asal_surat || !perihal || !tanggal_surat || !tanggal_diterima || !id_kategori) {
      const { data: kategori } = await supabase.from('kategori_surat').select('id, nama_kategori, kode_kategori');
      return res.status(400).render('surat_masuk/create', {
        title: 'Buat Surat Masuk',
        kategori: kategori || [],
        error: 'Semua field wajib diisi.',
        form: { no_agenda, no_surat, asal_surat, perihal, tanggal_surat, tanggal_diterima, id_kategori },
        session: req.session,
      });
    }

    const userId = req.session.user.id;

    const { data: newSurat, error: insertError } = await supabase
      .from('surat_masuk')
      .insert([{
        no_agenda,
        no_surat,
        asal_surat,
        perihal,
        tanggal_surat,
        tanggal_diterima,
        file_url,
        id_kategori,
        id_user_input: userId,
        status_disposisi: 'belum',
      }])
      .select('id')
      .single();

    if (insertError) throw insertError;

    const { data: pimpinanUsers, error: fetchError } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'pimpinan');

    if (fetchError) throw fetchError;

    if (pimpinanUsers && pimpinanUsers.length > 0) {
      const tembusan_records = pimpinanUsers.map(user => ({
        jenis_surat: 'masuk',
        id_surat: newSurat.id,
        id_user_penerima: user.id,
        status_baca: 'belum',
      }));

      const { error: tembusan_error } = await supabase
        .from('tembusan')
        .insert(tembusan_records);

      if (tembusan_error) throw tembusan_error;
    }

    res.redirect(`/surat-masuk/${newSurat.id}`);
  } catch (err) {
    next(err);
  }
}

async function showSuratMasuk(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).send('Invalid id');

    const { data: surat, error: suratError } = await supabase
      .from('surat_masuk')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (suratError) throw suratError;
    if (!surat) return res.status(404).render('404', { title: 'Surat tidak ditemukan' });

    const { data: kategori } = await supabase
      .from('kategori_surat')
      .select('id, nama_kategori, kode_kategori')
      .eq('id', surat.id_kategori)
      .maybeSingle();

    const { data: disposisi, error: disposisiError } = await supabase
      .from('disposisi')
      .select('id, id_pengirim, id_penerima, instruksi, catatan, sifat, status_baca, tanggal_disposisi')
      .eq('id_surat_masuk', id)
      .order('tanggal_disposisi', { ascending: false });

    if (disposisiError) throw disposisiError;

    res.render('surat_masuk/detail', {
      title: 'Detail Surat Masuk',
      surat,
      kategori: kategori || {},
      disposisi: disposisi || [],
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function updateStatusDisposisi(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);
    const newStatus = req.body.status;

    if (!Number.isFinite(id) || !['belum', 'sudah'].includes(newStatus)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const { error } = await supabase
      .from('surat_masuk')
      .update({ status_disposisi: newStatus })
      .eq('id', id);

    if (error) throw error;

    res.redirect(`/surat-masuk/${id}`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listSuratMasuk,
  createFormSuratMasuk,
  createSuratMasuk,
  showSuratMasuk,
  updateStatusDisposisi,
};
