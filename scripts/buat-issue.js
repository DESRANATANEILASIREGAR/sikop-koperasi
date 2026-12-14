// Pemakaian:
//   node scripts/buat-issue.js            -> tampilkan perintah gh (dry run)
//   node scripts/buat-issue.js --jalankan -> buat label dan issue di repo (butuh gh auth login)
//   node scripts/buat-issue.js --md       -> cetak daftar temuan dalam Markdown
const { execFileSync } = require('node:child_process');
const temuan = require('../docs/temuan.json');

const CABANG = { corrective: 'fix', adaptive: 'chore', perfective: 'refactor', preventive: 'test' };
const LABEL = [
  ['corrective', 'd93a4a', 'Perbaikan bug / kesalahan perilaku aplikasi'],
  ['adaptive', '0a74d0', 'Penyesuaian lingkungan: upgrade dependency, perubahan API'],
  ['perfective', '8450dc', 'Refactoring, peningkatan performa atau keterbacaan'],
  ['preventive', '1c7d38', 'Menambah test, hardening keamanan, dokumentasi'],
  ['priority: high', 'b30f1f', 'Harus segera ditangani'],
  ['priority: medium', 'fbca04', 'Ditangani dalam siklus rilis ini'],
  ['priority: low', 'c2e0c6', 'Boleh ditunda'],
];

function isi(t) {
  return [
    '### Deskripsi masalah\n' + t.deskripsi,
    t.langkah ? '### Langkah reproduksi\n' + t.langkah : '',
    '### Perilaku yang diharapkan\n' + t.diharapkan,
    '### Perilaku yang terjadi\n' + t.terjadi,
    '### Lokasi\n' + t.lokasi,
    '### Jenis pemeliharaan & prioritas\n' + t.jenis + ' · ' + t.prioritas,
  ]
    .filter(Boolean)
    .join('\n\n');
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30).replace(/-$/, '');
}

if (process.argv.includes('--md')) {
  console.log('# Daftar temuan awal\n');
  temuan.forEach((t, i) => {
    const n = i + 1;
    console.log('## ' + n + '. ' + t.judul + '\n');
    console.log('Jenis: **' + t.jenis + '** · Prioritas: **' + t.prioritas + '** · Branch saran: `' + CABANG[t.jenis] + '/' + n + '-' + slug(t.judul) + '`\n');
    console.log(isi(t) + '\n');
  });
  process.exit(0);
}

const jalan = process.argv.includes('--jalankan');
function gh(args) {
  console.log('gh ' + args.map((a) => JSON.stringify(a)).join(' '));
  if (jalan) execFileSync('gh', args, { stdio: 'inherit' });
}

LABEL.forEach(([nama, warna, ket]) => gh(['label', 'create', nama, '--color', warna, '--description', ket, '--force']));
temuan.forEach((t) =>
  gh(['issue', 'create', '--title', t.judul, '--label', t.jenis + ',priority: ' + t.prioritas, '--body', isi(t)])
);
if (!jalan) console.log('\n(dry run) tambahkan --jalankan untuk benar-benar membuat issue');
