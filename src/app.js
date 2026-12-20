const express = require('express');
const db = require('./db');
const { buatJadwal } = require('./jadwal');
const { hitungDenda } = require('./denda');

const app = express();

app.use(express.json());
app.use(express.static('public'));

// Daftarkan anggota baru
app.post('/api/anggota', (req, res) => {
  const { nama } = req.body;

  if (!nama) {
    return res.status(400).json({ error: 'nama wajib diisi' });
  }

  const info = db
    .prepare('INSERT INTO anggota (nama) VALUES (?)')
    .run(nama);

  const nomor = 'KOP-' + String(info.lastInsertRowid).padStart(3, '0');

  db.prepare('UPDATE anggota SET nomor = ? WHERE id = ?')
    .run(nomor, info.lastInsertRowid);

  res.status(201).json({
    id: info.lastInsertRowid,
    nomor,
    nama,
    status: 'aktif'
  });
});

// Daftar anggota beserta total simpanan
// Perbaikan: menggunakan LEFT JOIN untuk menghindari N+1 Query
app.get('/api/anggota', (req, res) => {
  const rows = db
    .prepare(
      `SELECT
        a.*,
        COALESCE(SUM(s.jumlah), 0) AS total_simpanan
       FROM anggota a
       LEFT JOIN simpanan s ON s.anggota_id = a.id
       GROUP BY a.id
       ORDER BY a.id`
    )
    .all();

  res.json(rows);
});

// Cari anggota berdasarkan nama
// Perbaikan: menggunakan parameter SQL untuk mencegah SQL Injection
app.get('/api/anggota/cari', (req, res) => {
  const nama = req.query.nama || '';

  const rows = db
    .prepare(
      'SELECT * FROM anggota WHERE nama LIKE ? ORDER BY id'
    )
    .all('%' + nama + '%');

  res.json(rows);
});

// Ubah status anggota (aktif / nonaktif)
app.patch('/api/anggota/:id/status', (req, res) => {
  const { status } = req.body;

  if (!['aktif', 'nonaktif'].includes(status)) {
    return res.status(400).json({
      error: 'status harus aktif atau nonaktif'
    });
  }

  db.prepare('UPDATE anggota SET status = ? WHERE id = ?')
    .run(status, req.params.id);

  res.json({
    id: Number(req.params.id),
    status
  });
});

// Setoran simpanan (pokok / wajib / sukarela)
app.post('/api/simpanan', (req, res) => {
  const { anggota_id, jenis, jumlah } = req.body;

  // Issue 10: jumlah harus bilangan bulat positif
  if (
    !anggota_id ||
    !['pokok', 'wajib', 'sukarela'].includes(jenis) ||
    !Number.isInteger(jumlah) ||
    jumlah <= 0
  ) {
    return res.status(400).json({
      error: 'jumlah harus bilangan bulat positif'
    });
  }
  const tanggal = new Date().toISOString().slice(0, 10);
  db.prepare('INSERT INTO simpanan (anggota_id, jenis, jumlah, tanggal) VALUES (?, ?, ?, ?)').run(
    anggota_id,
    jenis,
    jumlah,
    tanggal
  );
  res.status(201).json({
    anggota_id,
    jenis,
    jumlah,
    tanggal,
  });
});

// Ajukan pinjaman: maksimal 3x total simpanan
app.post('/api/pinjaman', (req, res) => {
  const { anggota_id, pokok, tenor } = req.body;

  const anggota = db
    .prepare('SELECT * FROM anggota WHERE id = ?')
    .get(anggota_id);

  if (!anggota) {
    return res.status(404).json({
      error: 'Anggota tidak ditemukan'
    });
  }

  // Hanya anggota aktif yang boleh meminjam
  if (anggota.status !== 'aktif') {
    return res.status(422).json({
      error: 'Anggota tidak aktif'
    });
  }

  // Issue 10: pokok dan tenor harus bilangan bulat positif
  if (
    !Number.isInteger(pokok) ||
    pokok <= 0 ||
    !Number.isInteger(tenor) ||
    tenor <= 0
  ) {
    return res.status(400).json({
      error: 'pokok dan tenor harus bilangan bulat positif'
    });
  }

  const total = db
    .prepare(
      'SELECT COALESCE(SUM(jumlah), 0) AS t FROM simpanan WHERE anggota_id = ?'
    )
    .get(anggota_id).t;

  if (pokok > total * 3) {
    return res.status(422).json({
      error: 'Pinjaman melebihi 3x total simpanan'
    });
  }

  const tanggal = new Date().toISOString().slice(0, 10);
  const info = db
    .prepare(
      'INSERT INTO pinjaman (anggota_id, pokok, tenor, tanggal) VALUES (?, ?, ?, ?)'
    )
    .run(anggota_id, pokok, tenor, tanggal);

  const jadwal = buatJadwal(pokok, tenor, tanggal);

  for (const j of jadwal) {
    db.prepare(
      'INSERT INTO angsuran (pinjaman_id, ke, jatuh_tempo, jumlah) VALUES (?, ?, ?, ?)'
    ).run(info.lastInsertRowid, j.ke, j.jatuh_tempo, j.jumlah);
  }

  res.status(201).json({
    id: info.lastInsertRowid,
    pokok,
    tenor,
    tanggal,
    jadwal
  });
});

// Lihat pinjaman beserta jadwal angsuran
app.get('/api/pinjaman/:id', (req, res) => {
  const p = db
    .prepare('SELECT * FROM pinjaman WHERE id = ?')
    .get(req.params.id);

  if (!p) {
    return res.status(404).json({
      error: 'Pinjaman tidak ditemukan'
    });
  }

  p.jadwal = db
    .prepare(
      'SELECT * FROM angsuran WHERE pinjaman_id = ? ORDER BY ke'
    )
    .all(p.id);

  res.json(p);
});

// Bayar angsuran
app.post('/api/angsuran/bayar', (req, res) => {
  const { pinjaman_id, ke, tanggal } = req.body;

  const a = db
    .prepare(
      'SELECT * FROM angsuran WHERE pinjaman_id = ? AND ke = ?'
    )
    .get(pinjaman_id, ke);

  if (!a) {
    return res.status(404).json({
      error: 'Angsuran tidak ditemukan'
    });
  }

  if (a.dibayar) {
    return res.status(409).json({
      error: 'Angsuran sudah dibayar'
    });
  }
  const tgl = tanggal || new Date().toISOString().slice(0, 10);
  const denda = hitungDenda(a.jumlah, a.jatuh_tempo, tgl);

  db.prepare(
    'UPDATE angsuran SET dibayar = ?, denda = ? WHERE id = ?'
  ).run(tgl, denda, a.id);

  res.json({
    ke,
    jumlah: a.jumlah,
    denda,
    total_bayar: a.jumlah + denda
  });
});

module.exports = app;