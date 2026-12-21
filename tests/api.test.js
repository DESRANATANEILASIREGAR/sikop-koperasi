process.env.DB_PATH = ':memory:';

const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = 'http://127.0.0.1:' + server.address().port;
});

test.after(() => server.close());

async function kirim(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

test('daftar anggota mendapat nomor otomatis', async () => {
  const r = await kirim('POST', '/api/anggota', { nama: 'Pak Harun' });
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.data.nomor, 'KOP-001');
});

test('pinjaman melebihi 3x simpanan ditolak', async () => {
  const a = await kirim('POST', '/api/anggota', { nama: 'Bu Salmah' });
  await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'pokok', jumlah: 100000 });
  const r = await kirim('POST', '/api/pinjaman', { anggota_id: a.data.id, pokok: 400000, tenor: 4 });
  assert.strictEqual(r.status, 422);
});

test('pinjaman diterima dan membuat jadwal angsuran', async () => {
  const a = await kirim('POST', '/api/anggota', { nama: 'Pak Rusli' });
  await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'pokok', jumlah: 500000 });
  const r = await kirim('POST', '/api/pinjaman', { anggota_id: a.data.id, pokok: 1000000, tenor: 4 });
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.data.jadwal.length, 4);

  const bayar = await kirim('POST', '/api/angsuran/bayar', { pinjaman_id: r.data.id, ke: 1 });
  assert.strictEqual(bayar.status, 200);
  assert.strictEqual(bayar.data.denda, 0);
});

test('daftar anggota menyertakan total simpanan', async () => {
  const r = await kirim('GET', '/api/anggota');
  assert.strictEqual(r.status, 200);
  assert.ok(r.data.every((x) => typeof x.total_simpanan === 'number'));
});
test('daftar anggota menampilkan total simpanan yang benar', async () => {
  const a = await kirim('POST', '/api/anggota', { nama: 'Pak Joko' });
  await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'pokok', jumlah: 500000 });
  await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'wajib', jumlah: 100000 });
  const r = await kirim('GET', '/api/anggota');
  const x = r.data.find((m) => m.id === a.data.id);
  assert.strictEqual(x.total_simpanan, 600000);
});
test('anggota nonaktif tidak boleh meminjam', async () => {
  const a = await kirim('POST', '/api/anggota', { nama: 'Pak Ali' });
  await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'pokok', jumlah: 500000 });
  await kirim('PATCH', `/api/anggota/${a.data.id}/status`, { status: 'nonaktif' });
  const r = await kirim('POST', '/api/pinjaman', { anggota_id: a.data.id, pokok: 1000000, tenor: 3 });
  assert.strictEqual(r.status, 422);
});
test('pencarian anggota tidak rentan SQL injection', async () => {
  await kirim('POST', '/api/anggota', { nama: 'Pak Budi' });
  const r = await kirim('GET', '/api/anggota/cari?nama=' + encodeURIComponent("zzz' OR 1=1 --"));
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.data.length, 0);
});
test('simpanan negatif atau bukan bilangan bulat ditolak', async () => {
  const a = await kirim('POST', '/api/anggota', { nama: 'Bu Rina' });
  for (const jumlah of [-300000, 0, 1.5]) {
    const r = await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'sukarela', jumlah });
    assert.strictEqual(r.status, 400);
  }
});

test('pinjaman dengan tenor negatif ditolak', async () => {
  const a = await kirim('POST', '/api/anggota', { nama: 'Pak Dedi' });
  await kirim('POST', '/api/simpanan', { anggota_id: a.data.id, jenis: 'pokok', jumlah: 500000 });
  const r = await kirim('POST', '/api/pinjaman', { anggota_id: a.data.id, pokok: 1000, tenor: -3 });
  assert.strictEqual(r.status, 400);
});

