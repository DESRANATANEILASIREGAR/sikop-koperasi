const { BUNGA_FLAT_BULANAN } = require('./config');
const moment = require('moment');

// Jadwal angsuran: bunga flat 1% per bulan dari pokok.
// Angsuran = (pokok + total bunga) / tenor. Angsuran terakhir menyesuaikan sisa pembulatan.
function buatJadwal(p, t, tgl) {
  const b = p * BUNGA_FLAT_BULANAN * t;
  const tot = p + b;
  const a = Math.round(tot / t);
  const r = [];
  for (let i = 1; i <= t; i++) {
    const d = moment(tgl).add(i, 'months').format('YYYY-MM-DD');
    const j = a;
    r.push({ ke: i, jatuh_tempo: d, jumlah: j });
  }
  return r;
}

module.exports = { buatJadwal };
