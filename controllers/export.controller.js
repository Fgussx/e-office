const { supabase } = require('../config/supabase');
const PDFDocument = require('pdfkit');

function assertSupabaseConfigured() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
    const err = new Error('Supabase belum dikonfigurasi.');
    err.status = 500;
    throw err;
  }
}

async function exportSuratMasuk(req, res, next) {
  try {
    assertSupabaseConfigured();

    const dateFrom = req.query.dateFrom || null;
    const dateTo = req.query.dateTo || null;

    let query = supabase
      .from('surat_masuk')
      .select('no_agenda, asal_surat, perihal, tanggal_diterima, status_disposisi')
      .order('tanggal_diterima', { ascending: false });

    if (dateFrom) query = query.gte('tanggal_diterima', dateFrom);
    if (dateTo) query = query.lte('tanggal_diterima', dateTo);

    const { data: surat, error } = await query;
    if (error) throw error;

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-surat-masuk.pdf"');

    doc.pipe(res);

    doc.fontSize(18).text('LAPORAN SURAT MASUK', { align: 'center' });
    doc.fontSize(10).text(`Periode: ${dateFrom || 'Semua'} s/d ${dateTo || 'Terbaru'}`, { align: 'center' });
    doc.moveDown();

    const tableTop = doc.y;
    const col1 = 50;
    const col2 = 150;
    const col3 = 300;
    const col4 = 450;
    const col5 = 520;
    const rowHeight = 20;

    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('No. Agenda', col1, tableTop);
    doc.text('Asal Surat', col2, tableTop);
    doc.text('Perihal', col3, tableTop);
    doc.text('Tanggal', col4, tableTop);
    doc.text('Status', col5, tableTop);

    doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

    doc.fontSize(9).font('Helvetica');
    let y = tableTop + 25;

    (surat || []).forEach(s => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.text(s.no_agenda.substring(0, 15), col1, y);
      doc.text(s.asal_surat.substring(0, 20), col2, y);
      doc.text(s.perihal.substring(0, 40), col3, y);
      doc.text(new Date(s.tanggal_diterima).toLocaleDateString('id-ID'), col4, y);
      doc.text(s.status_disposisi === 'sudah' ? 'Sudah' : 'Belum', col5, y);

      y += rowHeight;
    });

    doc.moveTo(50, y).lineTo(550, y).stroke();
    doc.moveDown();
    doc.fontSize(9).text(`Total: ${surat?.length || 0} surat`, { align: 'right' });
    doc.text(`Tanggal Cetak: ${new Date().toLocaleString('id-ID')}`, { align: 'right' });

    doc.end();
  } catch (err) {
    next(err);
  }
}

async function exportSuratKeluar(req, res, next) {
  try {
    assertSupabaseConfigured();

    const dateFrom = req.query.dateFrom || null;
    const dateTo = req.query.dateTo || null;

    let query = supabase
      .from('surat_keluar')
      .select('no_surat, tujuan_surat, perihal, tanggal_surat, status_approval')
      .order('tanggal_surat', { ascending: false });

    if (dateFrom) query = query.gte('tanggal_surat', dateFrom);
    if (dateTo) query = query.lte('tanggal_surat', dateTo);

    const { data: surat, error } = await query;
    if (error) throw error;

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-surat-keluar.pdf"');

    doc.pipe(res);

    doc.fontSize(18).text('LAPORAN SURAT KELUAR', { align: 'center' });
    doc.fontSize(10).text(`Periode: ${dateFrom || 'Semua'} s/d ${dateTo || 'Terbaru'}`, { align: 'center' });
    doc.moveDown();

    const tableTop = doc.y;
    const col1 = 50;
    const col2 = 150;
    const col3 = 280;
    const col4 = 420;
    const col5 = 500;
    const rowHeight = 20;

    doc.fontSize(10).font('Helvetica-Bold');
    doc.text('No. Surat', col1, tableTop);
    doc.text('Tujuan', col2, tableTop);
    doc.text('Perihal', col3, tableTop);
    doc.text('Tanggal', col4, tableTop);
    doc.text('Status', col5, tableTop);

    doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

    doc.fontSize(9).font('Helvetica');
    let y = tableTop + 25;

    (surat || []).forEach(s => {
      if (y > 700) {
        doc.addPage();
        y = 50;
      }

      doc.text(s.no_surat.substring(0, 15), col1, y);
      doc.text(s.tujuan_surat.substring(0, 20), col2, y);
      doc.text(s.perihal.substring(0, 30), col3, y);
      doc.text(new Date(s.tanggal_surat).toLocaleDateString('id-ID'), col4, y);
      doc.text(s.status_approval, col5, y);

      y += rowHeight;
    });

    doc.moveTo(50, y).lineTo(550, y).stroke();
    doc.moveDown();
    doc.fontSize(9).text(`Total: ${surat?.length || 0} surat`, { align: 'right' });
    doc.text(`Tanggal Cetak: ${new Date().toLocaleString('id-ID')}`, { align: 'right' });

    doc.end();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  exportSuratMasuk,
  exportSuratKeluar,
};
