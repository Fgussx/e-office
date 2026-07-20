const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi. Set SUPABASE_URL dan SUPABASE_ANON_KEY.');
    err.status = 500;
    throw err;
  }
}

async function listKategori(req, res, next) {
  try {
    assertSupabaseConfigured();

    const { data, error } = await supabase
      .from('kategori_surat')
      .select('id, kode_kategori, nama_kategori, created_at')
      .order('id', { ascending: true });

    if (error) throw error;

    res.render('kategori/index', {
      title: 'Kategori Surat',
      message: null,
      kategori: data || [],
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function createKategoriForm(req, res) {
    res.render('kategori/create', {
      title: 'Tambah Kategori Surat',
      error: null,
      form: { kode_kategori: '', nama_kategori: '' },
      session: req.session,
    });
}

async function createKategori(req, res, next) {
  try {
    assertSupabaseConfigured();

    const kode_kategori = (req.body.kode_kategori || '').trim();
    const nama_kategori = (req.body.nama_kategori || '').trim();

    if (!kode_kategori || !nama_kategori) {
      return res.status(400).render('kategori/create', {
        title: 'Tambah Kategori Surat',
        error: 'Kode kategori dan nama kategori wajib diisi.',
        form: { kode_kategori, nama_kategori },
        session: req.session,
      });
    }

    const { data, error } = await supabase
      .from('kategori_surat')
      .insert([{ kode_kategori, nama_kategori }])
      .select('id, kode_kategori, nama_kategori')
      .single();

    if (error) throw error;

    res.redirect('/kategori-surat');
  } catch (err) {
    // duplikasi kode_kategori biasanya akan lempar error postgres unique violation
    return next(err);
  }
}

async function showKategori(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).send('Invalid id');

    const { data, error } = await supabase
      .from('kategori_surat')
      .select('id, kode_kategori, nama_kategori, created_at')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;

    if (!data) return res.status(404).render('404', { title: 'Tidak ditemukan' });

    res.render('kategori/detail', {
      title: 'Detail Kategori Surat',
      kategori: data,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listKategori,
  createKategoriForm,
  createKategori,
  showKategori,
};
