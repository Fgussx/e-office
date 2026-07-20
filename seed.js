require('dotenv').config();

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedData() {
  console.log('Starting E-Office data seed...\n');

  try {
    console.log('1. Seeding kategori_surat...');
    const categories = [
      { kode_kategori: 'SK-001', nama_kategori: 'Surat Keputusan' },
      { kode_kategori: 'SK-002', nama_kategori: 'Surat Perintah' },
      { kode_kategori: 'SK-003', nama_kategori: 'Surat Pemberitahuan' },
      { kode_kategori: 'SK-004', nama_kategori: 'Surat Permohonan' },
      { kode_kategori: 'SK-005', nama_kategori: 'Surat Laporan' },
    ];

    for (const cat of categories) {
      const { error: checkError, data: existing } = await supabase
        .from('kategori_surat')
        .select('id')
        .eq('kode_kategori', cat.kode_kategori)
        .maybeSingle();

      if (checkError) throw checkError;

      if (!existing) {
        const { error: insertError } = await supabase
          .from('kategori_surat')
          .insert([cat]);

        if (insertError) throw insertError;
        console.log(`  ✓ ${cat.kode_kategori}`);
      }
    }

    console.log('✓ Kategori surat seeded\n');

    console.log('2. Creating test auth users...');
    const testUsers = [
      { email: 'admin@test.com', password: 'test123456', role: 'admin' },
      { email: 'pimpinan@test.com', password: 'test123456', role: 'pimpinan' },
      { email: 'staf@test.com', password: 'test123456', role: 'staf' },
    ];

    const createdAuthUsers = [];

    for (const testUser of testUsers) {
      const { data: existing, error: checkError } = await supabase.auth.admin.listUsers({
        filters: { email: testUser.email },
      });

      if (checkError) throw checkError;

      if (!existing || existing.users.length === 0) {
        const { data, error: createError } = await supabase.auth.admin.createUser({
          email: testUser.email,
          password: testUser.password,
          email_confirm: true,
        });

        if (createError) throw createError;
        createdAuthUsers.push({ ...data.user, role: testUser.role });
        console.log(`  ✓ Created auth user: ${testUser.email}`);
      } else {
        createdAuthUsers.push({ ...existing.users[0], role: testUser.role });
        console.log(`  ✓ Auth user already exists: ${testUser.email}`);
      }
    }

    console.log('✓ Auth users ready\n');

    console.log('3. Syncing users to users table...');
    for (const authUser of createdAuthUsers) {
      const { data: existing, error: checkError } = await supabase
        .from('users')
        .select('id')
        .eq('id', authUser.id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (!existing) {
        const { error: insertError } = await supabase
          .from('users')
          .insert([{
            id: authUser.id,
            email: authUser.email,
            nama_lengkap: authUser.email.split('@')[0],
            jabatan: authUser.role === 'admin' ? 'Administrator' : authUser.role === 'pimpinan' ? 'Pimpinan' : 'Staf',
            no_hp: '08123456789',
            role: authUser.role,
          }]);

        if (insertError) throw insertError;
        console.log(`  ✓ ${authUser.email} (${authUser.role})`);
      } else {
        console.log(`  ✓ ${authUser.email} already exists`);
      }
    }

    console.log('\n✅ Seed completed successfully!\n');
    console.log('Test credentials:');
    console.log('  Admin: admin@test.com / test123456');
    console.log('  Pimpinan: pimpinan@test.com / test123456');
    console.log('  Staf: staf@test.com / test123456\n');
    console.log('Access: http://localhost:3000/login');

  } catch (err) {
    console.error('❌ Error during seed:', err.message);
    process.exit(1);
  }
}

seedData();

