const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function listDisposisi(req, res, next) {
  try {
    assertSupabaseConfigured();

    const userId = req.session.user.id;

    const { data: disposisi, error } = await supabase
      .from('disposisi')
      .select('id, id_surat_masuk, instruksi, catatan, sifat, status_baca, tanggal_disposisi')
      .eq('id_penerima', userId)
      .order('tanggal_disposisi', { ascending: false });

    if (error) throw error;

    res.render('disposisi/index', {
      title: 'Disposisi Saya',
      disposisi: disposisi || [],
      unreadCount: (disposisi || []).filter(d => d.status_baca === 'belum').length,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function createDisposisi(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id_surat_masuk = Number(req.body.id_surat_masuk);
    const id_penerima = req.body.id_penerima;
    const instruksi = (req.body.instruksi || '').trim();
    const catatan = (req.body.catatan || '').trim();
    const sifat = req.body.sifat || 'biasa';

    if (!id_surat_masuk || !id_penerima || !instruksi) {
      return res.status(400).json({ error: 'Field wajib diisi.' });
    }

    const userId = req.session.user.id;

    const { error } = await supabase
      .from('disposisi')
      .insert([{
        id_surat_masuk,
        id_pengirim: userId,
        id_penerima,
        instruksi,
        catatan: catatan || null,
        sifat,
        status_baca: 'belum',
      }]);

    if (error) throw error;

    res.redirect(`/surat-masuk/${id_surat_masuk}`);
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
      .from('disposisi')
      .update({ status_baca: 'sudah' })
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function addCatatan(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);
    const catatan = (req.body.catatan || '').trim();

    if (!Number.isFinite(id) || !catatan) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const { error } = await supabase
      .from('disposisi')
      .update({ catatan })
      .eq('id', id);

    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listDisposisi,
  createDisposisi,
  updateStatusBaca,
  addCatatan,
};
