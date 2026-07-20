const { createClient } = require('@supabase/supabase-js');

// Disarankan simpan kredensial di environment (.env) dan jangan hardcode.
// EXAMPLE:
// SUPABASE_URL=xxxxx
// SUPABASE_ANON_KEY=xxxxx

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[supabase] SUPABASE_URL / SUPABASE_ANON_KEY belum di-set. Pastikan tambahkan environment variables.'
  );
}

const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

module.exports = { supabase };

