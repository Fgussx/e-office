const natural = require('natural');
const { supabase } = require('../config/supabase');

const classifier = new natural.BayesClassifier();

const trainingData = [
  { text: 'surat keputusan pengangkatan jabatan', category: 'SK-001' },
  { text: 'surat keputusan promosi', category: 'SK-001' },
  { text: 'perintah kerja urgent', category: 'SK-002' },
  { text: 'instruksi pimpinan penting', category: 'SK-002' },
  { text: 'pemberitahuan agenda rapat', category: 'SK-003' },
  { text: 'pengumuman perubahan kebijakan', category: 'SK-003' },
  { text: 'permohonan izin cuti', category: 'SK-004' },
  { text: 'permintaan rekomendasi', category: 'SK-004' },
  { text: 'laporan hasil evaluasi', category: 'SK-005' },
  { text: 'laporan kinerja bulanan', category: 'SK-005' },
];

function trainClassifier() {
  trainingData.forEach(item => {
    classifier.addDocument(item.text, item.category);
  });
  classifier.train();
}

function classifyDocument(perihal, asal) {
  const text = `${perihal} ${asal}`.toLowerCase();
  const category = classifier.classify(text);
  const scores = classifier.getClassifications(text);
  const confidence = scores[0]?.value || 0;

  return {
    category,
    confidence: Math.round(confidence * 100),
    suggestions: scores.slice(0, 3),
  };
}

async function suggestCategoryForSurat(suratId, perihal, asal, jenis = 'masuk') {
  try {
    const result = classifyDocument(perihal, asal);

    const { data: kategori } = await supabase
      .from('kategori_surat')
      .select('id, kode_kategori')
      .eq('kode_kategori', result.category)
      .maybeSingle();

    return {
      suggestedCategoryId: kategori?.id || null,
      suggestedCode: result.category,
      confidence: result.confidence,
      alternatives: result.suggestions.map(s => ({
        category: s.label,
        confidence: Math.round(s.value * 100),
      })),
    };
  } catch (err) {
    console.error('Classification error:', err);
    return null;
  }
}

trainClassifier();

module.exports = {
  classifyDocument,
  suggestCategoryForSurat,
};
