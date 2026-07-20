const { supabase } = require('../config/supabase');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi. Set SUPABASE_URL dan SUPABASE_ANON_KEY di environment.');
    err.status = 500;
    throw err;
  }
}

function renderLogin(error, formEmail = '') {
  return {
    title: 'Login',
    error: error || null,
    form: { email: formEmail || '' },
  };
}

async function getProfileByUserId(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, nama_lengkap, jabatan, no_hp, role, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('[auth] getProfileByUserId error:', error);
    throw error;
  }
  
  if (!data) {
    console.warn('[auth] profile not found for userId:', userId);
  }
  
  return data;
}

async function loginForm(req, res) {
  return res.render('login', renderLogin(null));
}

async function postLogin(req, res, next) {
  try {
    assertSupabaseConfigured();

    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).render('login', renderLogin('Email dan password wajib diisi.', email));
    }

    // NOTE: Supabase `supabase` yang ada di config/supabase.js adalah client query umum.
    // Auth password login tetap bisa dipakai melalui `supabase.auth.*`.
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res
        .status(401)
        .render('login', renderLogin('Email atau password salah.', email));
    }

    // `data` biasanya berisi: { user, session }
    const user = data?.user || data?.session?.user;
    if (!user?.id) {
      return res.status(500).render('login', renderLogin('Login gagal: user tidak ditemukan.', email));
    }

    const profile = await getProfileByUserId(user.id);
    
    if (!profile) {
      return res
        .status(403)
        .render('login', renderLogin('User belum terdaftar di tabel users. Hubungi admin.', email));
    }

    req.session.user = {
      id: profile.id,
      email: profile.email,
      nama_lengkap: profile.nama_lengkap,
      jabatan: profile.jabatan,
      no_hp: profile.no_hp,
      role: profile.role,
    };

    return res.redirect('/dashboard');
  } catch (err) {
    err.status = err.status || 500;
    return next(err);
  }
}

function logout(req, res) {
  req.session.destroy(() => {
    res.redirect('/login');
  });
}

module.exports = {
  loginForm,
  postLogin,
  logout,
};
