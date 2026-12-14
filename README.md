# SIKOP: Sistem Manajemen Koperasi

Aplikasi manajemen koperasi simpan pinjam berbasis Node.js (Express + SQLite): anggota, simpanan, pinjaman, jadwal angsuran, dan denda keterlambatan.

Repositori ini dipakai untuk **UAS Praktikum Pengujian dan Pemeliharaan Perangkat Lunak**: anggap aplikasi sudah live, tim pemeliharaan bertugas mengaudit dan merawatnya lewat GitHub Issue, Pull Request, dan CI.

## Menjalankan

```bash
npm install
npm start          # http://localhost:3000
npm test           # test otomatis (node:test)
npm run lint       # ESLint
```

Perlu Node.js 20 atau lebih baru.

## Aturan koperasi

- Nomor anggota otomatis `KOP-001`, `KOP-002`, dan seterusnya. Status anggota: `aktif` atau `nonaktif`.
- Simpanan ada tiga jenis: pokok, wajib, sukarela. Jumlah setoran harus bilangan bulat positif.
- Pinjaman hanya untuk **anggota aktif**, maksimal **3x total simpanan**.
- Bunga flat **1% per bulan** dari pokok. Angsuran per bulan = (pokok + total bunga) / tenor. Angsuran terakhir menyesuaikan sisa pembulatan agar total pembayaran tepat.
- Denda: masa tenggang 3 hari. Lewat dari itu, **0,5% dari angsuran per hari** keterlambatan, maksimum **20% dari angsuran**.

## Endpoint

| Method | Path | Fungsi |
|---|---|---|
| POST | /api/anggota | `{nama}` daftarkan anggota |
| GET | /api/anggota | daftar anggota + total simpanan |
| GET | /api/anggota/cari?nama= | cari anggota berdasarkan nama |
| PATCH | /api/anggota/:id/status | `{status}` aktif atau nonaktif |
| POST | /api/simpanan | `{anggota_id, jenis, jumlah}` setoran simpanan |
| POST | /api/pinjaman | `{anggota_id, pokok, tenor}` ajukan pinjaman + jadwal |
| GET | /api/pinjaman/:id | pinjaman beserta jadwal angsuran |
| POST | /api/angsuran/bayar | `{pinjaman_id, ke, tanggal?}` bayar angsuran, hitung denda |

## Alur UAS

1. Salin repo ini ke akun kelompok, tambahkan `madasepandri` sebagai collaborator.
2. Aktifkan branch protection pada `main` (wajib PR + CI hijau).
3. Audit kode bersama, catat temuan sebagai issue. Daftar awal ada di [`docs/KUNCI-TEMUAN.md`](docs/KUNCI-TEMUAN.md) dan bisa dibuat otomatis:
   ```bash
   gh auth login
   node scripts/buat-issue.js            # lihat dulu (dry run)
   node scripts/buat-issue.js --jalankan # buat 7 label dan 10 issue
   ```
4. Tiap anggota menambah temuan sendiri, lalu perbaiki satu issue per branch dan ajukan PR.
# sikop-koperasi
