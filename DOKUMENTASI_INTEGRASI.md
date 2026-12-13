# SIMAS Terpadu — Dokumentasi Penggabungan 7 Modul & Ulasan Arsitektur

Dokumen ini merangkum hasil pengolahan 7 arsip rancangan Stitch menjadi satu aplikasi web terpadu (**SIMAS Terpadu**) tanpa mengurangi satu pun layar, komponen, formulir, maupun struktur internal aslinya.

## 1. Cara Membuka Aplikasi

- **Langsung di Browser**: Buka berkas `index.html` dengan klik ganda (bekerja baik melalui protokol `file://` maupun server lokal/hosting).
- **Pintasan Cepat**: Tekan `Ctrl + K` untuk mencari modul atau layar mana pun di seluruh 44 layar.

## 2. Struktur 7 Menu Utama (44 Layar Utuh)

| No | Menu Utama | Kategori | Folder Modul | Jumlah Layar | Layar Pengaturan Bawaan |
|---:|---|---|---|---:|---|
| 1 | **Generator PBD Sekolah** | Perencanaan | `modules/generator-pbd/` | 6 | Ada (`2. Identitas Sekolah`) |
| 2 | **e-RKAS Sekolah** | Keuangan & BOSP | `modules/e-rkas/` | 9 | Belum ada (diarahkan ke Usulan) |
| 3 | **Daftar Belanja (SIPLah)** | Keuangan & BOSP | `modules/daftar-belanja/` | 4 | Belum ada (diarahkan ke Usulan) |
| 4 | **Amprah & Kwitansi** | Keuangan & BOSP | `modules/amprah-kwitansi/` | 6 | Ada (`Pengaturan Sekolah`) |
| 5 | **SIBAS Aset** | Sarana & Aset | `modules/sibas-aset/` | 4 | Belum ada (diarahkan ke Usulan) |
| 6 | **Surat Menyurat v2.0** | Tata Usaha | `modules/surat-sekolah/` | 7 | Ada (`Pengaturan & Pratinjau Kop`) |
| 7 | **Manajemen KKG & KKKS** | Komunitas Gugus | `modules/kkg-kkks/` | 8 | Ada (`Pengaturan Profil & Notifikasi`) |

## 3. Ulasan Tindakan Penggabungan (Architectural & UX Review)

### A. Nilai Positif & Kecocokan Alami (Sangat Tepat Disatukan)
1. **Satu Ekosistem Bisnis Sekolah**: Lima modul utama (`Generator PBD` → `e-RKAS` → `Daftar Belanja` → `Amprah & Kwitansi` → `SIBAS Aset`) membentuk rantai kerja tata kelola BOSP & Aset sekolah yang berurutan secara regulasi, dilengkapi `Surat Menyurat` (Tata Usaha) dan `KKG & KKKS` (Komunitas Gugus).
2. **Kompatibilitas Desain Tinggi**: 6 dari 7 modul sudah memakai bahasa desain senada (Biru Institusional / Navy + permukaan terang `#f8f9ff`/`#f9f9ff` + Inter/Plus Jakarta Sans). Hanya modul `Amprah & Kwitansi` yang memakai gaya *Editorial Civic Ledger* (Deep Teal `#003441` + Cream `#F5F1E8` + Playfair Display).
3. **Zero Regression lewat Arsitektur Shell + Isolation Bridge**: Karena tiap paket Stitch memiliki konfigurasi warna Tailwind sendiri (`tailwind.config`) serta sidebar internal masing-masing, membungkusnya dengan **Top Main Menu Bar + Contextual Sub-Screen Bar + `module-bridge.js`** menjaga:
   - 100% tampilan dan skrip interaktif bawaan tetap bekerja tanpa konflik CSS/token warna.
   - Tidak terjadi "double-sidebar" yang mempersempit tabel keuangan/RKJM yang lebar.
   - Tautan sidebar internal Stitch yang sebelumnya `href="#"` kini aktif berpindah antar-layar secara nyata.

### B. Catatan Kritis & Risiko Saat Naik ke Tahap Produksi (Backend/Database)
1. **Duplikasi Pengaturan & Master Data**: Identitas sekolah, pejabat penandatangan, daftar pegawai/guru, kop surat, dan pagu BOSP saat ini tersebar di beberapa modul. Bila dibiarkan terpisah saat sudah memakai database (Google Sheets / Supabase / Firebase), perubahan 1 data (mis. pergantian Kepala Sekolah/Bendahara) harus diedit berulang kali di 4–6 tempat.
2. **Tautan Lintas Modul yang Sudah Tersirat**: Modul `Daftar Belanja` memiliki menu sidebar `Inventaris / KIB` yang secara alami merujuk ke `SIBAS Aset`, dan `Dashboard` yang beririsan dengan `e-RKAS`. Keduanya sudah kami hubungkan di `module-bridge.js`.
3. **Skala Ruang Lingkup Berbeda pada KKG & KKKS**: Enam modul pertama berskala **1 Sekolah (SDN 039 Tambusai Utara)**, sedangkan `KKG & KKKS` berskala **Antar-Sekolah dalam 1 Gugus/Kecamatan**. Saat masuk tahap autentikasi (login), hak akses modul KKG/KKKS perlu dipisahkan dari data internal keuangan sekolah agar sekolah lain di gugus tidak bisa mengakses RKAS/Amprah milik sekolah ini.

## 4. Status Implementasi 6 Pengaturan Terpusat (Disetujui & Aktif)

Seluruh 6 usulan telah **disetujui dan diterapkan langsung** melalui menu **Pengaturan** di bilah atas aplikasi (`assets/store.js`, `assets/app.js`, dan `assets/module-bridge.js`) tanpa mengurangi satu pun layar pengaturan bawaan modul:

1. **[Aktif] Sentralisasi Identitas Sekolah & Kop Resmi** — Tersimpan di Tab 1 (*Profil & Kop Sekolah*, lengkap dengan unggah logo & pratinjau kop resmi) dan otomatis menyelaraskan teks/input dummy di seluruh 44 layar modul (`SDN 01 Merdeka`, `SDN 01 Harapan Bangsa`, `SMPN 1 Nusantara`, `SDN 01 Jakarta Pusat`, dll.) ke 1 sumber kebenaran (**SDN 039 Tambusai Utara**).
2. **[Aktif] Penyatuan Pejabat Penandatangan & Master Pegawai/PTK** — Tersedia di Tab 2 (*Pejabat & Master SDM*) dengan CRUD tambah/hapus pegawai terpadu beserta NIP, jabatan, golongan, dan peran gugus KKG/KKKS.
3. **[Aktif] Sinkronisasi Tahun Anggaran Aktif & Pagu BOSP** — Tersedia di Tab 3 (*Tahun Anggaran & BOSP*), menampilkan lencana `TA 2026` di bilah atas, total pagu otomatis (Reguler + Kinerja + Daerah + SiLPA), serta sinkronisasi ke PBD Langkah 2.
4. **[Aktif] Pusat Format Penomoran Dokumen & URL QR Verifikasi** — Tersedia di Tab 4 (*Penomoran & QR*) lengkap dengan pratinjau langsung contoh nomor surat, BPU/Kwitansi, kode inventaris SIBAS, arsip e-RKAS, dan URL QR verifikasi.
5. **[Aktif] Jembatan Alur Data Antar-Modul (Data Pipeline)** — Tersedia di Tab 5 serta tombol kontekstual **Kirim ke...** dan **Impor Masuk** di bilah sub-layar untuk 3 alur: Pra-ARKAS PBD → Kertas Kerja e-RKAS, Daftar Belanja → Buku Induk SIBAS, dan Amprah/Kwitansi → BKU e-RKAS.
6. **[Aktif] Harmonisasi Tema Visual, Role Pengguna (SSO) & Notifikasi** — Tersedia di Tab 6 serta dropdown **Role SSO** di bilah atas: pilihan mode tema (*Identitas Asli Tiap Modul* vs *Tema Institusional Seragam Biru SIMAS*), isolasi ketat role **Anggota Gugus KKG/KKKS (Sekolah Lain)** agar 6 modul internal SDN 039 terkunci, 4 preferensi notifikasi global, serta Ekspor/Impor cadangan JSON.

## 5. Panduan Operasional Lanjutan

- **Pemasangan Cloud Aman (GAS + GitHub Pages)**: lihat [PANDUAN_DEPLOY_AMAN.md](PANDUAN_DEPLOY_AMAN.md).
- **SOP Perbaikan, Revisi & Rollback Tanpa Gangguan**: lihat [PANDUAN_REVISI_AMAN.md](PANDUAN_REVISI_AMAN.md).
