# Panduan Pemasangan Aman — SIMAS Terpadu (Google Apps Script + GitHub Pages)

Panduan ini memandu Anda memasang penyimpanan aman **Google Sheets (Google Drive Sekolah)** sebagai backend dan **GitHub Pages (HTTPS)** sebagai frontend.

---

## Ringkasan Keamanan Arsitektur

- **Nol Rahasia di Kode & GitHub**: `SESSION_SECRET`, hash/salt `admin_darurat`, ID Spreadsheet, dan token pihak ketiga hanya tersimpan di **Script Properties** Google Apps Script.
- **Folder Backend Terpisah**: Folder `backend-gas/` sudah dikecualikan di `.gitignore` agar berkas `.gs` tidak ikut terunggah ke repositori publik GitHub Pages.
- **Sandi Terenkripsi & Token HMAC**: Setiap akun memakai 300 iterasi HMAC-SHA256 + salt acak unik. Sesi login memakai token HMAC bertanda tangan dengan batas 12 jam dan penguncian otomatis 15 menit setelah 5x salah sandi.
- **Isolasi Ketat KKG/KKKS di Server**: Akun dengan role `Anggota Gugus KKG/KKKS (Sekolah Lain)` ditolak langsung di server apabila mencoba membaca data pagu BOSP/pipeline atau mengubah pengaturan internal sekolah.

---

## Tahap A — Memasang Backend Google Apps Script (5 Berkas)

1. Buka [https://script.google.com/home/projects/create](https://script.google.com/home/projects/create) menggunakan **akun Google resmi sekolah/pemilik data**.
2. Ganti judul proyek menjadi **SIMAS Terpadu Backend**.
3. Klik ikon roda gigi **Setelan proyek** (kiri) → centang **Tampilkan file manifes "appsscript.json" di editor** → kembali ke **Editor**.
4. Salin isi **5 berkas** dari folder `backend-gas/` secara berurutan:
   - **`appsscript.json`** → sudah ada, ganti seluruh isinya dengan [backend-gas/appsscript.json](backend-gas/appsscript.json).
   - **`Kode.gs`** → sudah ada, ganti seluruh isinya dengan [backend-gas/Kode.gs](backend-gas/Kode.gs).
   - Klik **`+` → Skrip**, beri nama **`Config`** → tempel isi [backend-gas/Config.gs](backend-gas/Config.gs).
   - Klik **`+` → Skrip**, beri nama **`Security`** → tempel isi [backend-gas/Security.gs](backend-gas/Security.gs).
   - Klik **`+` → Skrip**, beri nama **`Db`** → tempel isi [backend-gas/Db.gs](backend-gas/Db.gs).
   - Tekan **`Ctrl + S`** untuk menyimpan semua berkas.
5. **Jalankan Setup Otomatis (Sekali Saja)**:
   - Buka berkas `Kode.gs`, pilih fungsi **`setupAppEnvironment`** di bilah atas, lalu klik **▷ Jalankan**.
   - Jika muncul *Otorisasi diperlukan* → **Tinjau izin** → pilih akun Google Anda → **Lanjutan** → **Buka SIMAS Terpadu Backend (tidak aman)** → **Izinkan**.
   - Tunggu sampai Log Eksekusi menulis **`✅ SETUP SELESAI!`** beserta tautan Google Sheets baru Anda di Google Drive.
   - **PENTING**: Catat **Username (`admin_darurat`)** dan **Password** acak yang tercetak di Log Eksekusi — sandi tersebut hanya tampil **sekali**.
6. **Deploy sebagai Aplikasi Web**:
   - Klik **Deploy** → **Deployment baru** → ikon roda gigi → pilih **Aplikasi web**.
   - **Deskripsi**: `v2.0`
   - **Jalankan sebagai**: **Saya** (*Me*)
   - **Yang memiliki akses**: **Siapa saja** (*Anyone*) — wajib agar GitHub Pages dapat memanggil API; data tetap aman karena seluruh endpoint dilindungi token sesi HMAC.
   - Klik **Deploy**, lalu salin **URL Aplikasi web** yang berakhiran `/exec`.
7. **Uji Koneksi**:
   - Buka URL `https://script.google.com/macros/s/.../exec?ping=1` di tab browser baru.
   - Berhasil apabila muncul JSON diawali `{"ok":true,"data":{"app":"SIMAS Terpadu...","terkonfigurasi":true}}`.

---

## Tahap B — Menghubungkan Frontend & Deploy ke GitHub Pages

1. Buka berkas `assets/config.js` menggunakan Notepad/editor kode, lalu tempel URL `/exec` Anda:
   ```javascript
   window.SIMAS_CONFIG = {
     GAS_API_URL: 'https://script.google.com/macros/s/AKfycbxxxxxxxxxxxx/exec'
   };
   ```
   Simpan berkas (`Ctrl + S`). Pastikan tidak ada rahasia/sandi di berkas ini.
2. Buat repositori baru di [https://github.com/new](https://github.com/new):
   - Nama repositori bebas (misal `simas-terpadu-sdn039`), pilih **Public**, dan **jangan** centang *Add a README file*.
3. Buka **PowerShell** di dalam folder proyek `c:\Users\Aqmar\Music\projek ku`, lalu jalankan perintah berikut satu per satu (ganti `USERNAME` dan `NAMA-REPO`):
   ```powershell
   git init
   git add .
   git commit -m "SIMAS Terpadu v2.0 - Frontend & Secure GAS Integration"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
   > **Catatan**: Jika diminta *Password* di terminal, gunakan **GitHub Personal Access Token (PAT)** dengan centang `repo` dari `https://github.com/settings/tokens` (layar terminal memang tidak menampilkan karakter saat token ditempel — langsung tekan Enter).
4. **Aktifkan GitHub Pages (HTTPS)**:
   - Di halaman repositori GitHub: buka **Settings** → **Pages**.
   - **Source**: `Deploy from a branch` → **Branch**: `main` dan folder `/ (root)` → klik **Save**.
   - Centang **Enforce HTTPS**.
   - Tunggu 1–2 menit hingga tautan hijau `https://USERNAME.github.io/NAMA-REPO/` aktif.

---

## Tahap C — Pengaturan Awal Setelah Online & Pemeliharaan

1. Buka alamat GitHub Pages Anda — layar **Masuk SIMAS Terpadu** akan muncul otomatis.
2. Masuk pertama kali menggunakan `admin_darurat` dan kata sandi dari Log Eksekusi Tahap A.
3. Buka menu **Pengaturan → Tab 7 (Cloud, Akun & Audit)** lalu buat akun reguler terpisah untuk:
   - **Operator / Admin Sekolah** (`admin`)
   - **Kepala Sekolah** (`kepsek`)
   - **Bendahara BOSP** (`bendahara`)
   - **Pengurus Barang** (`pengurus-barang`)
   - **Tata Usaha** (`tata-usaha`)
   - **Anggota Gugus KKG/KKKS** (`anggota-gugus` — otomatis terisolasi dari data internal sekolah)
4. **Fungsi Pemeliharaan di Editor Apps Script** (jalankan hanya bila diperlukan):
   - `bersihkanCache()` — jalankan jika Anda mengedit baris Google Sheets secara manual agar perubahan langsung terbaca tanpa menunggu cache 1 jam.
   - `resetAksesDarurat()` — membuat sandi baru untuk `admin_darurat` bila lupa (otomatis membuka kunci lockout dan mencabut sesi darurat lama).
   - `rotasiSecretSesi()` — mengganti `SESSION_SECRET` untuk memaksa keluar semua sesi di seluruh perangkat saat kondisi darurat.
