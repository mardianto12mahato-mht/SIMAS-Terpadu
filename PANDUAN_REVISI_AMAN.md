# Panduan Perbaikan & Revisi Aman — SIMAS Terpadu

Panduan ini disusun sebagai SOP agar setiap perbaikan, penambahan fitur, atau revisi di kemudian hari **tidak merusak data sekolah, tidak memutus koneksi pengguna, dan tidak mengubah struktur 7 Menu Utama (44 layar) yang sudah berjalan**.

---

## 1. Lima Aturan Emas (Wajib Dipatuhi Saat Revisi)

1. **Jangan Pernah Buat "Deployment Baru" Saat Revisi Backend GAS**
   - Jika Anda klik *Deploy → Deployment baru*, Google akan membuat URL `/exec` baru sehingga aplikasi di GitHub Pages terputus.
   - **Cara yang benar**: Klik **Deploy → Kelola deployment (*Manage deployments*) → ikon Pensil (*Edit*) → Versi: `Versi baru` → Deploy**. URL `/exec` tetap sama dan pengguna tidak terganggu.
2. **Backup 2 Lapis Sebelum Perubahan Besar**
   - **Data Sheets**: Buka Spreadsheet database → **File → Buat salinan** (beri nama mis. `Backup_SIMAS_2026-04-01`).
   - **Pengaturan**: Di aplikasi buka **Pengaturan → Tab 6 → Ekspor JSON**.
3. **Skema Google Sheets Bersifat *Append-Only* (Hanya Tambah, Jangan Hapus/Geser)**
   - **Dilarang** menghapus baris 1 (header), mengubah nama kolom lama (`id`, `value_json`, `pass_hash`, dll.), atau menyisipkan kolom di tengah.
   - Jika butuh kolom baru, **tambahkan di paling kanan**; jika butuh modul data baru, **buat tab (sheet) baru**.
4. **Jangan Pernah Sentuh Rahasia di Script Properties**
   - `SESSION_SECRET`, `EMERGENCY_PASS_HASH`, `EMERGENCY_SALT`, `SPREADSHEET_ID` tidak boleh disalin ke kode `.gs`/`.js` atau dihapus saat revisi.
   - Fungsi `setupAppEnvironment()` sudah dibuat **idempoten** (aman dijalankan ulang bila menambah sheet baru tanpa menimpa rahasia maupun data lama).
5. **Uji Lokal Dulu Sebelum Push ke GitHub Pages**
   - Buka `index.html` di komputer Anda terlebih dahulu untuk memastikan tampilan & tombol berfungsi normal sebelum menjalankan `git push`.

---

## 2. Peta Dampak Revisi (Apa yang Diubah & Apa yang Perlu Di-deploy)

Gunakan tabel ini sebelum mulai mengedit agar perubahan tepat sasaran dan tidak menyentuh bagian yang tidak perlu:

| Jenis Revisi | Berkas yang Diedit | Perlu Update GAS? | Perlu Push GitHub? | Risiko ke Data |
|---|---|---:|---:|---|
| **A. Ubah teks, warna, tata letak, atau format cetak 1 layar modul** (mis. Kwitansi, KIR, F4 Belanja) | `modules/<modul>/<layar>/code.html` | Tidak | **Ya** | 0% (Aman penuh) |
| **B. Tambah sub-layar baru di modul yang sudah ada** | Tambah `modules/<modul>/<layar-baru>/code.html` (+ tag `module-bridge.js`) & daftarkan di `assets/registry.js` | Tidak | **Ya** | 0% (Aman penuh) |
| **C. Tambah Menu Utama ke-8 (modul baru)** | Folder baru di `modules/`, daftar di `assets/registry.js`, tambah ID modul ke `ROLES` di `assets/store.js` & `ROLE_RULES` di `backend-gas/Config.gs` | **Ya** (Edit deployment) | **Ya** | Rendah |
| **D. Ubah tampilan Shell / Beranda / Pengaturan Terpusat** | `index.html`, `assets/app.css`, `assets/app.js` | Tidak | **Ya** | 0% (Aman penuh) |
| **E. Tambah endpoint API baru / aturan RBAC / tabel Sheets baru** | `backend-gas/*.gs` + `assets/api.js` / `assets/store.js` | **Ya** (Edit deployment) | **Ya** | Sedang (Wajib backup) |
| **F. Koreksi data sekolah/pegawai/pagu harian** | Langsung dari menu **Pengaturan Terpusat** di aplikasi (atau edit Sheets + `bersihkanCache()`) | Tidak | Tidak | 0% |

---

## 3. Prosedur Revisi Langkah Demi Langkah

### Skenario 1 — Revisi Frontend Saja (Tampilan / Layar Modul / Shell)
Cocok untuk revisi desain, koreksi ejaan, penambahan tombol UI, atau penambahan layar baru.

1. Edit berkas di `modules/...` atau `assets/...` di komputer Anda.
2. *(Khusus jika menambah file HTML layar baru)*: Pastikan tepat sebelum `</body>` ada baris jembatan:
   ```html
   <script src="../../../assets/module-bridge.js"></script>
   ```
3. Periksa sintaks JavaScript bila mengedit `assets/*.js` (buka PowerShell di folder proyek):
   ```powershell
   node --check assets\app.js
   node --check assets\store.js
   node --check assets\module-bridge.js
   ```
4. Uji buka `index.html` di browser. Pastikan tidak ada error di konsol (`F12`).
5. Kirim pembaruan ke GitHub Pages:
   ```powershell
   git status
   git add .
   git commit -m "Revisi: jelaskan perubahan singkat Anda"
   git push
   ```
6. Tunggu ±30–60 detik, lalu buka situs GitHub Pages dan tekan **`Ctrl + Shift + R`** (*Hard Reload*) untuk melihat versi terbaru.

> **Catatan keamanan Git**: Pastikan `git status` **tidak pernah** menampilkan folder `backend-gas/` (sudah dilindungi `.gitignore`).

---

### Skenario 2 — Revisi Backend Google Apps Script (API / Logika / Keamanan)
Cocok untuk menambah aksi API, menambah sheet baru, atau memperbaiki logika server.

1. Buat salinan cadangan Spreadsheet di Google Drive terlebih dahulu.
2. Edit berkas di folder lokal `backend-gas/` (agar dokumentasi lokal selalu sinkron), lalu salin isinya ke berkas yang sama di editor Google Apps Script (`Config.gs`, `Security.gs`, `Db.gs`, atau `Kode.gs`) dan tekan **`Ctrl + S`**.
3. Jika ada penambahan tab sheet baru di `setupAppEnvironment()`, jalankan `setupAppEnvironment()` sekali (aman, tidak menimpa data/rahasia lama).
4. **Update Deployment TANPA Mengubah URL `/exec`**:
   - Klik **Deploy** → **Kelola deployment** (*Manage deployments*).
   - Pilih deployment aktif Anda → klik ikon **Pensil (Edit)**.
   - Pada kolom **Versi**, pilih **`Versi baru`** dan beri catatan singkat (mis. `v2.1 - tambah laporan`).
   - Klik **Deploy** → **Selesai**.
5. Jalankan fungsi **`bersihkanCache()`** di editor Apps Script agar seluruh cache lama disegarkan.
6. Uji koneksi lewat `URL_EXEC?ping=1` dan coba login di aplikasi.

---

### Skenario 3 — Koreksi Data Manual di Google Sheets
Jika operator terpaksa memperbaiki data langsung di Google Sheets:

1. **Yang BOLEH diedit**: Isi sel pada tab `Master_SDM`, `Alur_Data`, atau kolom `nama`/`role`/`aktif` pada `Pengguna`.
2. **Yang DILARANG diedit manual**:
   - Baris 1 (nama kolom header).
   - Kolom `id` (kunci unik baris).
   - Kolom `pass_salt` dan `pass_hash` pada tab `Pengguna` (untuk ganti sandi, wajib lewat menu **Pengaturan → Tab 7 → Reset Sandi**).
   - Format JSON pada kolom `value_json` di tab `Pengaturan` (rawan salah tanda kutip — sebaiknya ubah lewat UI aplikasi).
3. Setelah selesai mengedit di Sheets:
   - Klik tombol **Segarkan Server** di aplikasi **ATAU** jalankan `bersihkanCache()` di editor Apps Script agar perubahan langsung tampil (jika tidak dijalankan, cache server akan segar otomatis maksimal dalam 1 jam).

---

## 4. Prosedur Pemulihan Cepat (*Rollback*) Jika Revisi Bermasalah

Jika setelah revisi terjadi kesalahan tampilan atau bug saat jam kerja sekolah, kembalikan ke versi stabil dalam kurang dari 2 menit:

### A. Rollback Frontend (GitHub Pages)
```powershell
git log --oneline -n 5
git revert <KODE_COMMIT_TERAKHIR> --no-edit
git push
```
*(Gunakan `git revert`, bukan `git reset --hard`, agar riwayat revisi tetap aman dan tercatat.)*

### B. Rollback Backend (Google Apps Script)
1. Buka editor Apps Script → **Deploy** → **Kelola deployment**.
2. Klik ikon **Pensil (Edit)** pada deployment aktif.
3. Pada dropdown **Versi**, pilih **nomor versi sebelumnya yang stabil**.
4. Klik **Deploy**. Aplikasi langsung kembali normal tanpa mengubah URL `/exec`.

### C. Rollback Data (Google Sheets)
1. Buka Spreadsheet database → **File → Histori versi → Lihat histori versi**.
2. Pilih waktu sebelum kesalahan terjadi → klik **Pulihkan versi ini**.
3. Jalankan `bersihkanCache()` di Apps Script.

---

## 5. Jadwal Pemeliharaan Berkala (Rekomendasi Sekolah)

- **Bulanan (akhir bulan setelah tutup BKU)**:
  - Unduh cadangan pengaturan JSON (**Pengaturan → Tab 6 → Ekspor JSON**).
  - Buat salinan bulanan Spreadsheet database di folder `Exports` Google Drive.
  - Periksa **Pengaturan → Tab 7 → Log Audit Keamanan** untuk memastikan tidak ada percobaan login mencurigakan.
- **Semesteran / Pergantian Pejabat**:
  - Mutakhirkan Kepala Sekolah / Bendahara / Pengurus Barang cukup di **Pengaturan → Tab 2** (otomatis berubah di seluruh 7 modul).
  - Nonaktifkan akun pegawai yang mutasi di **Pengaturan → Tab 7** (sesi langsung tercabut otomatis).
- **Tahunan (Pergantian Tahun Anggaran)**:
  - Ubah **Tahun Anggaran Aktif & Pagu BOSP** di **Pengaturan → Tab 3**.
  - Jika tab `Audit_Log` atau `Alur_Data` sudah sangat besar (> 5.000 baris), arsipkan ke salinan spreadsheet tahun lama agar performa tetap cepat (< 300 ms).

---

## 6. Format Permintaan Revisi ke AI (Agar Aman di Sesi Berikutnya)

Saat Anda ingin meminta bantuan revisi di kemudian hari, gunakan format singkat ini agar AI langsung menjaga keutuhan struktur & data Anda:

```text
Revisi SIMAS Terpadu:
- Modul / Layar yang direvisi : [mis. Amprah & Kwitansi -> layar kwitansi]
- Tujuan perubahan            : [mis. tambah kolom tanggal bayar & tanda tangan penerima]
- Batasan wajib               : Jangan kurangi 7 menu utama / 44 layar, jangan ubah skema kolom lama Google Sheets, dan jangan ubah URL /exec.
```
