const moment = require('moment');

// Denda keterlambatan:
// - Masa tenggang 3 hari (tidak ada denda)
// - Lewat dari itu: 0,5% dari angsuran per hari keterlambatan
// - Maksimum denda 20% dari angsuran
function hitungDenda(jumlah, jatuhTempo, tanggalBayar) {
  const hari = moment(tanggalBayar).diff(moment(jatuhTempo), 'days');
  if (hari <= 3) return 0;
  return Math.min(Math.round(jumlah * 0.005 * hari), Math.round(jumlah * 0.2));
}

module.exports = { hitungDenda };
