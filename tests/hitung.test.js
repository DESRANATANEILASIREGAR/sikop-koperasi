const test = require('node:test');
const assert = require('node:assert');
const { buatJadwal } = require('../src/jadwal');
const { hitungDenda } = require('../src/denda');

test('jadwal: jumlah angsuran sesuai tenor dan jatuh tempo bulanan', () => {
  const j = buatJadwal(1000000, 4, '2026-01-15');
  assert.strictEqual(j.length, 4);
  assert.strictEqual(j[0].jatuh_tempo, '2026-02-15');
  assert.strictEqual(j[3].jatuh_tempo, '2026-05-15');
});

test('jadwal: angsuran = (pokok + bunga flat 1%/bulan) / tenor', () => {
  const j = buatJadwal(1000000, 4, '2026-01-15');
  assert.strictEqual(j[0].jumlah, 260000);
});

test('denda: tidak ada denda dalam masa tenggang 3 hari', () => {
  assert.strictEqual(hitungDenda(260000, '2026-02-15', '2026-02-15'), 0);
  assert.strictEqual(hitungDenda(260000, '2026-02-15', '2026-02-18'), 0);
});

test('denda: 0,5% per hari jika telat lebih dari 3 hari', () => {
  assert.strictEqual(hitungDenda(260000, '2026-02-15', '2026-02-25'), 13000);
});

test('denda: maksimum 20% dari angsuran', () => {
  assert.strictEqual(hitungDenda(260000, '2026-01-01', '2027-02-10'), 52000);
});
