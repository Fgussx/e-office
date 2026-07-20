// Indonesian translations
const id = {
  app: { title: 'E-Office Inalite', subtitle: 'Sistem Manajemen Surat Digital' },
  nav: { home: 'Home', dashboard: 'Dashboard', analytics: 'Analytics', search: 'Cari', masuk: 'Surat Masuk', keluar: 'Surat Keluar', disposisi: 'Disposisi', tembusan: 'Tembusan', users: 'Users', kategori: 'Kategori', audit: 'Audit', BI: 'BI', logout: 'Logout' },
  common: { save: 'Simpan', cancel: 'Batal', back: '← Kembali', delete: 'Hapus', edit: 'Ubah', create: 'Tambah', filter: 'Filter', export: 'Export', search: 'Cari', noData: 'Tidak ada data.', loading: 'Memuat...' },
  auth: { login: 'Login', email: 'Email', password: 'Password', loginBtn: 'Masuk', loginError: 'Email atau password salah.', notFound: 'User belum terdaftar.', title: 'Login - E-Office Inalite' },
  surat: { noAgenda: 'No. Agenda', noSurat: 'No. Surat', asal: 'Asal Surat', tujuan: 'Tujuan Surat', perihal: 'Perihal', tanggal: 'Tanggal Surat', tanggalDiterima: 'Tanggal Diterima', kategori: 'Kategori', status: 'Status', belum: 'Belum', sudah: 'Sudah', draft: 'Draft', proses: 'Proses', disetujui: 'Disetujui', ditolak: 'Ditolak' },
  disposisi: { title: 'Disposisi', instruksi: 'Instruksi', catatan: 'Catatan', sifat: 'Sifat', penerima: 'Penerima', biasa: 'Biasa', penting: 'Penting', segera: 'Segera', rahasia: 'Rahasia', baca: 'Tandai Baca', unread: 'Belum Dibaca' },
  dashboard: { stats: { suratMasuk: 'Surat Masuk', suratKeluar: 'Surat Keluar', disposisiPending: 'Disposisi Pending', approvalPending: 'Approval Pending' }, activity: 'Aktivitas Terbaru' },
  audit: { title: 'Audit Log', exportCSV: 'Export CSV', dariTanggal: 'Dari Tanggal', keTanggal: 'Ke Tanggal', resource: 'Resource', action: 'Action', timestamp: 'Waktu' },
  errors: { notFound: 'Halaman tidak ditemukan.', forbidden: 'Akses ditolak.', serverError: 'Terjadi kesalahan server.' },
};

// English translations
const en = {
  app: { title: 'E-Office Inalite', subtitle: 'Digital Letter Management System' },
  nav: { home: 'Home', dashboard: 'Dashboard', analytics: 'Analytics', search: 'Search', masuk: 'Incoming Mail', keluar: 'Outgoing Mail', disposisi: 'Disposition', tembusan: 'CC', users: 'Users', kategori: 'Categories', audit: 'Audit', BI: 'BI', logout: 'Logout' },
  common: { save: 'Save', cancel: 'Cancel', back: '← Back', delete: 'Delete', edit: 'Edit', create: 'Create', filter: 'Filter', export: 'Export', search: 'Search', noData: 'No data available.', loading: 'Loading...' },
  auth: { login: 'Login', email: 'Email', password: 'Password', loginBtn: 'Sign In', loginError: 'Invalid email or password.', notFound: 'User not registered.', title: 'Login - E-Office Inalite' },
  surat: { noAgenda: 'Agenda No.', noSurat: 'Letter No.', asal: 'From', tujuan: 'To', perihal: 'Subject', tanggal: 'Date', tanggalDiterima: 'Received Date', kategori: 'Category', status: 'Status', belum: 'Pending', sudah: 'Done', draft: 'Draft', proses: 'Process', disetujui: 'Approved', ditolak: 'Rejected' },
  disposisi: { title: 'Disposition', instruksi: 'Instruction', catatan: 'Note', sifat: 'Priority', penerima: 'Recipient', biasa: 'Normal', penting: 'Important', segera: 'Urgent', rahasia: 'Confidential', baca: 'Mark Read', unread: 'Unread' },
  dashboard: { stats: { suratMasuk: 'Incoming Mail', suratKeluar: 'Outgoing Mail', disposisiPending: 'Pending Disposition', approvalPending: 'Pending Approval' }, activity: 'Recent Activity' },
  audit: { title: 'Audit Log', exportCSV: 'Export CSV', dariTanggal: 'From Date', keTanggal: 'To Date', resource: 'Resource', action: 'Action', timestamp: 'Timestamp' },
  errors: { notFound: 'Page not found.', forbidden: 'Access denied.', serverError: 'Server error occurred.' },
};

const translations = { id, en };

function t(key, lang = 'id') {
  const keys = key.split('.');
  let value = translations[lang] || translations.id;
  for (const k of keys) {
    if (value && typeof value === 'object') value = value[k];
    else return key;
  }
  return value || key;
}

function i18nMiddleware(req, res, next) {
  const lang = req.session?.user?.lang || req.cookies?.lang || 'id';
  req.lang = lang;
  res.locals.t = (key) => t(key, lang);
  res.locals.lang = lang;
  next();
}

module.exports = { t, i18nMiddleware, translations };
