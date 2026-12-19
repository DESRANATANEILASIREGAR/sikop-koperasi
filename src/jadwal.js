const moment = require('moment');

const BUNGA_BULANAN = 0.01;

function hitungTotalBunga(pokok, tenor) {
  return pokok * BUNGA_BULANAN * tenor;
}

function hitungAngsuranBulanan(totalPinjaman, tenor) {
  return Math.round(totalPinjaman / tenor);
}

function hitungJumlahAngsuran(angsuranBulanan, totalPinjaman, tenor, ke) {
  if (ke === tenor) {
    return Math.round(totalPinjaman) - angsuranBulanan * (tenor - 1);
  }
  return angsuranBulanan;
}

function hitungJatuhTempo(tanggalMulai, ke) {
  return moment(tanggalMulai).add(ke, 'months').format('YYYY-MM-DD');
}

// Jadwal angsuran: bunga flat 1% per bulan dari pokok.
// Angsuran = (pokok + total bunga) / tenor. Angsuran terakhir menyesuaikan sisa pembulatan.
function buatJadwal(pokok, tenor, tanggalMulai) {
  const totalBunga = hitungTotalBunga(pokok, tenor);
  const totalPinjaman = pokok + totalBunga;
  const angsuranBulanan = hitungAngsuranBulanan(totalPinjaman, tenor);
  const jadwal = [];

  for (let ke = 1; ke <= tenor; ke += 1) {
    jadwal.push({
      ke,
      jatuh_tempo: hitungJatuhTempo(tanggalMulai, ke),
      jumlah: hitungJumlahAngsuran(angsuranBulanan, totalPinjaman, tenor, ke),
    });
  }

  return jadwal;
}

module.exports = { buatJadwal };