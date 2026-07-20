const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi. Set SUPABASE_URL dan SUPABASE_ANON_KEY.');
    err.status = 500;
    throw err;
  }
}

async function listSuratKeluar(req, res, next) {
  try {
    assertSupabaseConfigured();

    const statusFilter = req.query.status || null;
    let query = supabase
      .from('surat_keluar')
      .select('id, no_surat, tujuan_surat, perihal, tanggal_surat, status_approval, created_at')
      .order('created_at', { ascending: false });

    if (statusFilter && ['draft', 'proses', 'disetujui', 'ditolak'].includes(statusFilter)) {
      query = query.eq('status_approval', statusFilter);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.render('surat_keluar/index', {
      title: 'Surat Keluar',
      surat: data || [],
      statusFilter,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function createFormSuratKeluar(req, res, next) {
  try {
    assertSupabaseConfigured();

    const { data: kategori, error: katError } = await supabase
      .from('kategori_surat')
      .select('id, nama_kategori, kode_kategori')
      .order('nama_kategori', { ascending: true });

    const { data: pimpinan, error: pimpError } = await supabase
      .from('users')
      .select('id, nama_lengkap')
      .eq('role', 'pimpinan')
      .order('nama_lengkap', { ascending: true });

    if (katError || pimpError) throw katError || pimpError;

    res.render('surat_keluar/create', {
      title: 'Buat Surat Keluar',
      kategori: kategori || [],
      pimpinan: pimpinan || [],
      error: null,
      form: { no_surat: '', tujuan_surat: '', perihal: '', tanggal_surat: '', id_kategori: '', id_penandatangan: '' },
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function createSuratKeluar(req, res, next) {
  try {
    assertSupabaseConfigured();

    const no_surat = (req.body.no_surat || '').trim();
    const tujuan_surat = (req.body.tujuan_surat || '').trim();
    const perihal = (req.body.perihal || '').trim();
    const tanggal_surat = req.body.tanggal_surat ? new Date(req.body.tanggal_surat).toISOString().split('T')[0] : null;
    const id_kategori = parseInt(req.body.id_kategori, 10);
    const id_penandatangan = req.body.id_penandatangan || null;
    const file_url = req.body.file_url || null;

    if (!no_surat || !tujuan_surat || !perihal || !tanggal_surat || !id_kategori) {
      const { data: kategori } = await supabase.from('kategori_surat').select('id, nama_kategori, kode_kategori');
      const { data: pimpinan } = await supabase.from('users').select('id, nama_lengkap').eq('role', 'pimpinan');
      return res.status(400).render('surat_keluar/create', {
        title: 'Buat Surat Keluar',
        kategori: kategori || [],
        pimpinan: pimpinan || [],
        error: 'Semua field wajib diisi.',
        form: { no_surat, tujuan_surat, perihal, tanggal_surat, id_kategori, id_penandatangan },
        session: req.session,
      });
    }

    const userId = req.session.user.id;

    const { data: newSurat, error: insertError } = await supabase
      .from('surat_keluar')
      .insert([{
        no_surat,
        tujuan_surat,
        perihal,
        tanggal_surat,
        file_url,
        id_kategori,
        id_user_buat: userId,
        id_penandatangan,
        status_approval: 'draft',
      }])
      .select('id')
      .single();

    if (insertError) throw insertError;

    const { data: admin, error: adminError } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin')
      .limit(1)
      .maybeSingle();

    if (adminError) throw adminError;

    const verifikasi_records = [];
    if (admin) {
      verifikasi_records.push({
        id_surat_keluar: newSurat.id,
        id_user_verifikator: admin.id,
        urutan_verifikasi: 1,
        status_verifikasi: 'menunggu',
      });
    }

    if (id_penandatangan) {
      verifikasi_records.push({
        id_surat_keluar: newSurat.id,
        id_user_verifikator: id_penandatangan,
        urutan_verifikasi: 2,
        status_verifikasi: 'menunggu',
      });
    }

    if (verifikasi_records.length > 0) {
      const { error: verifError } = await supabase
        .from('verifikasi_surat')
        .insert(verifikasi_records);

      if (verifError) throw verifError;
    }

    res.redirect(`/surat-keluar/${newSurat.id}`);
  } catch (err) {
    next(err);
  }
}

async function showSuratKeluar(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).send('Invalid id');

    const { data: surat, error: suratError } = await supabase
      .from('surat_keluar')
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

    const { data: verifikasi, error: verifError } = await supabase
      .from('verifikasi_surat')
      .select('id, id_user_verifikator, urutan_verifikasi, status_verifikasi, catatan_revisi, tanggal_proses')
      .eq('id_surat_keluar', id)
      .order('urutan_verifikasi', { ascending: true });

    if (verifError) throw verifError;

    const { data: verifikators } = await supabase
      .from('users')
      .select('id, nama_lengkap');

    const verifikasiWithNames = (verifikasi || []).map(v => {
      const user = verifikators?.find(u => u.id === v.id_user_verifikator);
      return { ...v, nama_verifikator: user?.nama_lengkap || 'Unknown' };
    });

    res.render('surat_keluar/detail', {
      title: 'Detail Surat Keluar',
      surat,
      kategori: kategori || {},
      verifikasi: verifikasiWithNames,
      currentUser: req.session.user,
      session: req.session,
    });
  } catch (err) {
    next(err);
  }
}

async function updateApprovalStatus(req, res, next) {
  try {
    assertSupabaseConfigured();

    const id = Number(req.params.id);
    const verifikasiId = Number(req.body.verifikasi_id);
    const newStatus = req.body.status;
    const catatan = (req.body.catatan || '').trim();

    if (!Number.isFinite(id) || !Number.isFinite(verifikasiId) || !['disetujui', 'direvisi', 'ditolak'].includes(newStatus)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    const { error: updateError } = await supabase
      .from('verifikasi_surat')
      .update({
        status_verifikasi: newStatus,
        catatan_revisi: catatan || null,
        tanggal_proses: new Date().toISOString(),
      })
      .eq('id', verifikasiId);

    if (updateError) throw updateError;

    const { data: allVerifikasi } = await supabase
      .from('verifikasi_surat')
      .select('status_verifikasi')
      .eq('id_surat_keluar', id);

    const allApproved = allVerifikasi?.every(v => v.status_verifikasi === 'disetujui');

    if (allApproved) {
      const { error: suratUpdateError } = await supabase
        .from('surat_keluar')
        .update({ status_approval: 'disetujui' })
        .eq('id', id);

      if (suratUpdateError) throw suratUpdateError;

      const { data: surat } = await supabase
        .from('surat_keluar')
        .select('id_penandatangan')
        .eq('id', id)
        .maybeSingle();

      if (surat?.id_penandatangan) {
        const { error: tembusan_error } = await supabase
          .from('tembusan')
          .insert({
            jenis_surat: 'keluar',
            id_surat: id,
            id_user_penerima: surat.id_penandatangan,
            status_baca: 'belum',
          });

        if (tembusan_error && tembusan_error.code !== '23505') throw tembusan_error;
      }
    } else if (newStatus === 'ditolak') {
      const { error: suratUpdateError } = await supabase
        .from('surat_keluar')
        .update({ status_approval: 'ditolak' })
        .eq('id', id);

      if (suratUpdateError) throw suratUpdateError;
    } else {
      const { error: suratUpdateError } = await supabase
        .from('surat_keluar')
        .update({ status_approval: 'proses' })
        .eq('id', id);

      if (suratUpdateError) throw suratUpdateError;
    }

    res.redirect(`/surat-keluar/${id}`);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listSuratKeluar,
  createFormSuratKeluar,
  createSuratKeluar,
  showSuratKeluar,
  updateApprovalStatus,
};
