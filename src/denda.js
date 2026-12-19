// Denda keterlambatan:
// - Masa tenggang 3 hari (tidak ada denda)
// - Lewat dari itu: 0,5% dari angsuran per hari keterlambatan
// - Maksimum denda 20% dari angsuran
function hitungDenda(jumlah, jatuhTempo, tanggalBayar) {
  const msPerHari = 24 * 60 * 60 * 1000;
  const hari = Math.floor(
    (new Date(tanggalBayar + 'T00:00:00Z') - new Date(jatuhTempo + 'T00:00:00Z')) / msPerHari
  );
  if (hari <= 3) return 0;
  return Math.min(
    Math.round(jumlah * 0.005 * hari),
    Math.round(jumlah * 0.2)
  );
}

module.exports = { hitungDenda };