# Daftar temuan awal

## 1. Anggota nonaktif masih bisa mengajukan pinjaman

Jenis: **corrective** · Prioritas: **high** · Branch saran: `fix/1-anggota-nonaktif-masih-bisa-me`

### Deskripsi masalah
Aturan koperasi: hanya anggota aktif yang boleh meminjam. Endpoint pinjaman tidak memeriksa status anggota, jadi anggota yang sudah dinonaktifkan tetap mendapat pinjaman.

### Langkah reproduksi
1. POST /api/anggota {"nama":"Pak Ali"}
2. POST /api/simpanan {"anggota_id":1,"jenis":"pokok","jumlah":500000}
3. PATCH /api/anggota/1/status {"status":"nonaktif"}
4. POST /api/pinjaman {"anggota_id":1,"pokok":1000000,"tenor":3}

### Perilaku yang diharapkan
Respons 422 dengan pesan anggota tidak aktif.

### Perilaku yang terjadi
Respons 201 dan jadwal angsuran dibuat.

### Lokasi
src/app.js: POST /api/pinjaman

### Jenis pemeliharaan & prioritas
corrective · high

## 2. Total angsuran tidak sama dengan pokok + bunga akibat pembulatan

Jenis: **corrective** · Prioritas: **high** · Branch saran: `fix/2-total-angsuran-tidak-sama-deng`

### Deskripsi masalah
Setiap angsuran dibulatkan dengan cara yang sama, padahal angsuran terakhir seharusnya menyesuaikan sisa agar total pembayaran tepat. Anggota membayar lebih sedikit dari kewajiban.

### Langkah reproduksi
1. Jalankan node -e "const {buatJadwal:b}=require('./src/jadwal');const j=b(1000000,3,'2026-01-15');console.log(j.map(x=>x.jumlah),j.reduce((s,x)=>s+x.jumlah,0))"

### Perilaku yang diharapkan
Angsuran 343333, 343333, 343334 dengan total 1030000.

### Perilaku yang terjadi
Angsuran 343333 ketiganya dengan total 1029999.

### Lokasi
src/jadwal.js: buatJadwal

### Jenis pemeliharaan & prioritas
corrective · high

## 3. Denda keterlambatan tidak dibatasi maksimum 20% dari angsuran

Jenis: **corrective** · Prioritas: **medium** · Branch saran: `fix/3-denda-keterlambatan-tidak-diba`

### Deskripsi masalah
Aturan menyebut denda maksimal 20% dari angsuran, tetapi kode tidak menerapkan batas itu sehingga denda bisa lebih besar daripada angsurannya sendiri.

### Langkah reproduksi
1. Jalankan node -e "const {hitungDenda:d}=require('./src/denda');console.log(d(260000,'2026-01-01','2027-02-10'))"

### Perilaku yang diharapkan
Denda 52000 (20% dari 260000).

### Perilaku yang terjadi
Denda 526500.

### Lokasi
src/denda.js: hitungDenda

### Jenis pemeliharaan & prioritas
corrective · medium

## 4. Upgrade express dan hapus body-parser karena dependency usang

Jenis: **adaptive** · Prioritas: **medium** · Branch saran: `chore/4-upgrade-express-dan-hapus-body`

### Deskripsi masalah
express 4.17.1 dan body-parser 1.19.0 sudah usang. npm audit melaporkan 8 kerentanan (3 low, 5 high). body-parser terpisah juga tidak perlu karena express sudah menyediakan express.json().

### Langkah reproduksi
1. npm install
2. npm audit

### Perilaku yang diharapkan
Dependency di versi aman dan npm audit tanpa kerentanan high.

### Perilaku yang terjadi
npm audit melaporkan 8 kerentanan.

### Lokasi
package.json

### Jenis pemeliharaan & prioritas
adaptive · medium

## 5. Ganti moment.js yang berstatus maintenance dan berkerentanan

Jenis: **adaptive** · Prioritas: **low** · Branch saran: `chore/5-ganti-moment-js-yang-berstatus`

### Deskripsi masalah
moment 2.29.1 hanya menerima perbaikan keamanan, dan versi ini terkena path traversal pada moment.locale. Operasi tanggal yang dipakai (tambah bulan, selisih hari, format) bisa diganti Date bawaan atau date-fns.

### Langkah reproduksi
1. npm audit
2. Cari penggunaan moment di src/

### Perilaku yang diharapkan
Tanggal diproses tanpa moment dan perilaku jadwal serta denda tidak berubah (test tetap hijau).

### Perilaku yang terjadi
Tiga file bergantung pada moment 2.29.1.

### Lokasi
src/jadwal.js, src/denda.js, src/app.js; package.json

### Jenis pemeliharaan & prioritas
adaptive · low

## 6. Daftar anggota memakai query N+1 untuk total simpanan

Jenis: **perfective** · Prioritas: **medium** · Branch saran: `refactor/6-daftar-anggota-memakai-query-n`

### Deskripsi masalah
Server menjalankan satu query total simpanan untuk setiap anggota di dalam loop, sehingga makin banyak anggota makin lambat.

### Langkah reproduksi
1. Daftarkan 100 anggota
2. Buka GET /api/anggota dan hitung jumlah query

### Perilaku yang diharapkan
Satu query dengan LEFT JOIN dan GROUP BY.

### Perilaku yang terjadi
1 query daftar anggota + 1 query per anggota.

### Lokasi
src/app.js: GET /api/anggota

### Jenis pemeliharaan & prioritas
perfective · medium

## 7. Angka aturan koperasi tersebar di banyak file (magic number)

Jenis: **perfective** · Prioritas: **medium** · Branch saran: `refactor/7-angka-aturan-koperasi-tersebar`

### Deskripsi masalah
Batas pinjaman, bunga, tarif denda, dan masa tenggang tertulis langsung di kode. Mengubah kebijakan koperasi berarti mencari angka di banyak file.

### Perilaku yang diharapkan
Semua aturan ada di satu modul konfigurasi dengan nama yang jelas, perilaku tidak berubah.

### Perilaku yang terjadi
Angka 3, 0.01, 0.005, dan 3 tertanam di tiga file.

### Lokasi
src/app.js (3x), src/jadwal.js (1%), src/denda.js (0,5%, 3 hari)

### Jenis pemeliharaan & prioritas
perfective · medium

## 8. Pecah buatJadwal: nama variabel samar dan satu fungsi mengerjakan banyak hal

Jenis: **perfective** · Prioritas: **low** · Branch saran: `refactor/8-pecah-buatjadwal-nama-variabel`

### Deskripsi masalah
Parameter dan variabel bernama p, t, tgl, b, tot, a, r, d, j sehingga sulit dibaca. Satu fungsi menghitung bunga, nominal angsuran, dan tanggal sekaligus.

### Perilaku yang diharapkan
Fungsi kecil terpisah (hitungBunga, hitungAngsuran, tanggalJatuhTempo) dengan nama jelas, test tetap hijau.

### Perilaku yang terjadi
Satu fungsi dengan nama variabel satu huruf.

### Lokasi
src/jadwal.js: buatJadwal

### Jenis pemeliharaan & prioritas
perfective · low

## 9. Pencarian anggota rentan SQL injection

Jenis: **preventive** · Prioritas: **high** · Branch saran: `test/9-pencarian-anggota-rentan-sql-i`

### Deskripsi masalah
Parameter nama disambung langsung ke string SQL sehingga penyerang bisa mengubah query dan membaca seluruh data anggota.

### Langkah reproduksi
1. Daftarkan satu anggota
2. Buka /api/anggota/cari?nama=zzz' OR 1=1 --

### Perilaku yang diharapkan
Hasil kosong karena tidak ada nama yang cocok.

### Perilaku yang terjadi
Seluruh anggota dikembalikan.

### Lokasi
src/app.js: GET /api/anggota/cari

### Jenis pemeliharaan & prioritas
preventive · high

## 10. Tambah validasi nominal: simpanan dan pinjaman negatif atau bukan angka diterima

Jenis: **preventive** · Prioritas: **high** · Branch saran: `test/10-tambah-validasi-nominal-simpan`

### Deskripsi masalah
Validasi hanya memeriksa nilai tidak kosong. Setoran bernilai negatif diterima dan mengurangi total simpanan, sehingga bisa dipakai memanipulasi saldo.

### Langkah reproduksi
1. POST /api/simpanan {"anggota_id":1,"jenis":"sukarela","jumlah":-300000}

### Perilaku yang diharapkan
Respons 400 karena jumlah harus bilangan bulat positif.

### Perilaku yang terjadi
Respons 201 dan total simpanan berkurang.

### Lokasi
src/app.js: POST /api/simpanan dan POST /api/pinjaman

### Jenis pemeliharaan & prioritas
preventive · high

