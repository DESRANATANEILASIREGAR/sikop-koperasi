const {
  TARIF_DENDA_HARIAN,
  MASA_TENGGANG_HARI,
  MAKS_DENDA_PERSEN,
} = require('./config');

const moment = require('moment');

// Denda keterlambatan:
// - Masa tenggang 3 hari (tidak ada denda)
// - Lewat dari itu: 0,5% dari angsuran per hari keterlambatan
// - Maksimum denda 20% dari angsuran
function hitungDenda(jumlah, jatuhTempo, tanggalBayar) {
  const hari = moment(tanggalBayar).diff(moment(jatuhTempo), 'days');
  if (hari <= MASA_TENGGANG_HARI) return 0;
  return Math.min(
    Math.round(jumlah * TARIF_DENDA_HARIAN * hari),
    Math.round(jumlah * MAKS_DENDA_PERSEN)
  );
}
module.exports = { hitungDenda };
