const d = n => { const x = new Date(); x.setDate(x.getDate() + n); return new Date(x - x.getTimezoneOffset()*6e4).toISOString().slice(0,10); };
const bulan = n => { const x = new Date(); x.setDate(10); x.setMonth(x.getMonth() - n); return x.toISOString().slice(0,10); };

export function contoh() {
  const data = {
    jadwal: [
      { id:'ibadah-minggu', nama:'Ibadah Minggu', tanggal:d(3), jam:'07:00', tempat:'Gedung Utama', pelayan:'Pdt. Yohanes' },
      { id:'ibadah-doa', nama:'Ibadah Doa', tanggal:d(6), jam:'18:00', tempat:'Ruang Doa', pelayan:'Pnt. Maria' }
    ],
    agenda: [
      { id:'natal', judul:'Perayaan Natal', tanggal:d(8), jam:'18:00', tempat:'Gedung Utama', deskripsi:'Ibadah dan perayaan Natal bersama.' },
      { id:'pemuda', judul:'Pelayanan Pemuda', tanggal:d(10), jam:'17:00', tempat:'Aula', deskripsi:'Persekutuan pemuda.' }
    ],
    pengumuman: [
      { id:'p1', judul:'Natal Bersama Jemaat', tanggal:d(-2), isi:'Seluruh jemaat diundang hadir bersama keluarga.' },
      { id:'p2', judul:'Perubahan Jadwal Ibadah', tanggal:d(-5), isi:'Mohon cek menu Jadwal Ibadah untuk jam terbaru.' }
    ],
    berita: [ { id:'b1', judul:'Bakti Sosial Warga Sekitar', tanggal:d(-7), isi:'Jemaat berbagi paket sembako kepada warga sekitar gereja.' } ],
    pelayanan: [
      { id:'l1', nama:'Paduan Suara', koordinator:'Ibu Ruth', jadwal:'Sabtu 16.00', anggota:'24', keterangan:'Latihan mingguan' },
      { id:'l2', nama:'Sekolah Minggu', koordinator:'Kak Debora', jadwal:'Minggu 09.00', anggota:'8', keterangan:'Pelayanan anak' }
    ],
    jemaat: [
      { id:'demo-jemaat', nama:'Budi Santoso', jk:'Pria', tglLahir:'1990-04-12', telp:'081200000001', email:'jemaat@gerejaku.test', alamat:'Jl. Melati 1', status:'Aktif' },
      { id:'j2', nama:'Siti Lestari', jk:'Wanita', tglLahir:'1993-08-02', telp:'081200000002', email:'', alamat:'Jl. Kenanga 5', status:'Aktif' },
      { id:'j3', nama:'Andreas Wijaya', jk:'Pria', tglLahir:'1985-01-20', telp:'081200000003', email:'', alamat:'Jl. Anggrek 9', status:'Aktif' }
    ],
    keuangan: [], absensi: [], surat: [], pesan: []
  };
  const masuk = [68,66,44,50,51,33], keluar = [49,42,24,33,35,23];
  for (let i=0;i<6;i++) data.keuangan.push(
    { id:'in'+i, tanggal:bulan(i), jenis:'Pemasukan', kategori:'Persembahan', jumlah:masuk[i]*1e6, keterangan:'Persembahan bulanan', jemaatId:'' },
    { id:'out'+i, tanggal:bulan(i), jenis:'Pengeluaran', kategori:'Operasional', jumlah:keluar[i]*1e6, keterangan:'Biaya operasional', jemaatId:'' });
  data.keuangan.push({ id:'per1', tanggal:bulan(0), jenis:'Pemasukan', kategori:'Perpuluhan', jumlah:500000, keterangan:'Perpuluhan', jemaatId:'demo-jemaat' });
  return data;
}
