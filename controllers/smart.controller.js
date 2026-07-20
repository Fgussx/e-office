const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function getSuggestedRecipients(req, res, next) {
  try {
    assertSupabaseConfigured();

    const suratId = Number(req.params.suratId);

    if (!Number.isFinite(suratId)) {
      return res.status(400).json({ error: 'Invalid surat ID' });
    }

    const { data: surat, error: suratError } = await supabase
      .from('surat_masuk')
      .select('asal_surat, perihal')
      .eq('id', suratId)
      .maybeSingle();

    if (suratError) throw suratError;
    if (!surat) return res.status(404).json({ error: 'Surat not found' });

    const { data: allUsers, error: usersError } = await supabase
      .from('users')
      .select('id, nama_lengkap, jabatan, role')
      .order('nama_lengkap');

    if (usersError) throw usersError;

    const { data: recentDisposisi, error: disposisiError } = await supabase
      .from('disposisi')
      .select('id_penerima')
      .eq('id_surat_masuk', suratId)
      .order('tanggal_disposisi', { ascending: false })
      .limit(10);

    if (disposisiError) throw disposisiError;

    const recentRecipients = recentDisposisi?.map(d => d.id_penerima) || [];

    const suggestions = (allUsers || [])
      .filter(u => u.role !== 'staf')
      .map(u => ({
        ...u,
        score: recentRecipients.includes(u.id) ? 100 : Math.random() * 50,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json({ suggestions, perihal: surat.perihal });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getSuggestedRecipients,
};
