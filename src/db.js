const Database = require('better-sqlite3');

const db = new Database(process.env.DB_PATH || 'koperasi.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS anggota (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nomor TEXT,
    nama TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'aktif'
  );
  CREATE TABLE IF NOT EXISTS simpanan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anggota_id INTEGER NOT NULL,
    jenis TEXT NOT NULL,
    jumlah INTEGER NOT NULL,
    tanggal TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS pinjaman (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anggota_id INTEGER NOT NULL,
    pokok INTEGER NOT NULL,
    tenor INTEGER NOT NULL,
    tanggal TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS angsuran (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pinjaman_id INTEGER NOT NULL,
    ke INTEGER NOT NULL,
    jatuh_tempo TEXT NOT NULL,
    jumlah INTEGER NOT NULL,
    dibayar TEXT,
    denda INTEGER
  );
`);

module.exports = db;
