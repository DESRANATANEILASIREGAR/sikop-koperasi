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
  const base = new Date(tanggalMulai + 'T00:00:00Z');
  base.setUTCMonth(base.getUTCMonth() + ke);
  return base.toISOString().slice(0, 10);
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