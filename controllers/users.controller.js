const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function listUsers(req, res, next) {
  try {
    assertSupabaseConfigured();

    const { data: users, error } = await supabase
      .from('users')
      .select('id, email, nama_lengkap, jabatan, no_hp, role, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.render('users/index', {
      title: 'Manajemen User',
      users: users || [],
    });
  } catch (err) {
    next(err);
  }
}

async function createFormUser(req, res) {
  res.render('users/create', {
    title: 'Buat User Baru',
    error: null,
    form: { email: '', nama_lengkap: '', jabatan: '', no_hp: '', role: 'staf' },
  });
}

async function createUser(req, res, next) {
  try {
    assertSupabaseConfigured();

    const email = (req.body.email || '').trim().toLowerCase();
    const nama_lengkap = (req.body.nama_lengkap || '').trim();
    const jabatan = (req.body.jabatan || '').trim();
    const no_hp = (req.body.no_hp || '').trim();
    const role = req.body.role || 'staf';
    const password = req.body.password || '';

    if (!email || !nama_lengkap || !jabatan || !no_hp || !password) {
      return res.status(400).render('users/create', {
        title: 'Buat User Baru',
        error: 'Semua field wajib diisi.',
        form: { email, nama_lengkap, jabatan, no_hp, role },
      });
    }

    if (password.length < 6) {
      return res.status(400).render('users/create', {
        title: 'Buat User Baru',
        error: 'Password minimal 6 karakter.',
        form: { email, nama_lengkap, jabatan, no_hp, role },
      });
    }

    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      return res.status(400).render('users/create', {
        title: 'Buat User Baru',
        error: authError.message || 'Gagal membuat auth user.',
        form: { email, nama_lengkap, jabatan, no_hp, role },
      });
    }

    const { error: userInsertError } = await supabase
      .from('users')
      .insert([{
        id: authUser.user.id,
        email,
        nama_lengkap,
        jabatan,
        no_hp,
        role,
      }]);

    if (userInsertError) throw userInsertError;

    res.redirect('/users');
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    assertSupabaseConfigured();

    const userId = req.params.id;

    const { error: deleteUserError } = await supabase.auth.admin.deleteUser(userId);
    if (deleteUserError) throw deleteUserError;

    const { error: deleteProfileError } = await supabase
      .from('users')
      .delete()
      .eq('id', userId);

    if (deleteProfileError) throw deleteProfileError;

    res.redirect('/users');
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listUsers,
  createFormUser,
  createUser,
  deleteUser,
};
