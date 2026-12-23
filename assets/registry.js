/**
 * SIMAS Terpadu — Registry 7 Menu Utama & 44 Layar Bawaan
 * Seluruh struktur berkas asli dari 7 arsip Stitch dipertahankan 100% tanpa pengurangan.
 */
window.SIMAS_REGISTRY = {
  app: {
    name: 'SIMAS Terpadu',
    subtitle: 'Sistem Manajemen Administrasi & Keuangan Sekolah',
    schoolName: 'Semua Satuan Pendidikan',
    version: '1.0.0-unified'
  },

  modules: [
    {
      id: 'generator-pbd',
      shortTitle: 'Generator PBD',
      title: 'Generator PBD Sekolah',
      category: 'Perencanaan',
      icon: 'auto_awesome_mosaic',
      accent: '#1d4ed8',
      accentBg: '#eff6ff',
      designName: 'Generator PBD Sekolah',
      description: 'Perencanaan Berbasis Data dari Rapor Pendidikan hingga Matriks RKJM 4 Tahun, RKT, dan Kertas Kerja Pra-ARKAS.',
      defaultScreen: '1._upload_rapor_pendidikan',
      hasOwnSettings: true,
      settingsNote: 'Memiliki langkah "2. Identitas Sekolah" (Dinas, NPSN, Kepala Sekolah, Komite, Pagu BOSP).',
      screens: [
        { id: '1._upload_rapor_pendidikan', label: '1. Upload Rapor', icon: 'upload_file', path: 'modules/generator-pbd/1._upload_rapor_pendidikan/code.html' },
        { id: '2._identitas_sekolah', label: '2. Identitas Sekolah', icon: 'badge', path: 'modules/generator-pbd/2._identitas_sekolah/code.html', isSettings: true },
        { id: '3._matriks_rkjm_4_tahun', label: '3. Matriks RKJM (4 Thn)', icon: 'table_view', path: 'modules/generator-pbd/3._matriks_rkjm_4_tahun/code.html' },
        { id: '4._rkt', label: '4. RKT', icon: 'event_note', path: 'modules/generator-pbd/4._rkt/code.html' },
        { id: '5._kertas_kerja_pra_arkas', label: '5. Kertas Kerja Pra-ARKAS', icon: 'description', path: 'modules/generator-pbd/5._kertas_kerja_pra_arkas/code.html' },
        { id: '6._unduh_dokumen', label: '6. Unduh Dokumen', icon: 'download', path: 'modules/generator-pbd/6._unduh_dokumen/code.html' }
      ]
    },
    {
      id: 'e-rkas',
      shortTitle: 'e-RKAS',
      title: 'e-RKAS Sekolah',
      category: 'Keuangan & BOSP',
      icon: 'account_balance_wallet',
      accent: '#004ac6',
      accentBg: '#eef2ff',
      designName: 'e-RKAS Sekolah',
      description: 'Penganggaran BOSP, penyusunan kertas kerja, analisis proporsi, pergeseran/perubahan, penatausahaan BKU, pengesahan, dan arsip.',
      defaultScreen: '1._penganggaran_home',
      hasOwnSettings: true,
      settingsNote: 'Memiliki layar Pengaturan e-RKAS lengkap (12 sub-menu: Profil, Pengguna, Kode Aktivasi, Pagu & Sumber Dana, Saldo Awal, Referensi, Impor CSV, Juknis, FAQ, Log, Cadangan, Migrasi) tersinkronisasi ke Google Sheets.',
      screens: [
        { id: '1._penganggaran_home', label: 'Penganggaran', icon: 'home', path: 'modules/e-rkas/1._penganggaran_home/code.html' },
        { id: '2._menyusun_kertas_kerja', label: 'Kertas Kerja', icon: 'edit_document', path: 'modules/e-rkas/2._menyusun_kertas_kerja/code.html' },
        { id: '3._review_grafik_proporsi', label: 'Review & Grafik', icon: 'pie_chart', path: 'modules/e-rkas/3._review_grafik_proporsi/code.html' },
        { id: '4._editor_pergeseran_perubahan', label: 'Pergeseran / Perubahan', icon: 'swap_horiz', path: 'modules/e-rkas/4._editor_pergeseran_perubahan/code.html' },
        { id: '5._penatausahaan_bku', label: 'Penatausahaan BKU', icon: 'menu_book', path: 'modules/e-rkas/5._penatausahaan_bku/code.html' },
        { id: '6._lembar_bku_bulanan', label: 'Lembar BKU Bulanan', icon: 'calendar_month', path: 'modules/e-rkas/6._lembar_bku_bulanan/code.html' },
        { id: '7._wizard_tambah_pembelanjaan', label: 'Tambah Pembelanjaan', icon: 'add_shopping_cart', path: 'modules/e-rkas/7._wizard_tambah_pembelanjaan/code.html' },
        { id: '8._pengesahan_verifikator', label: 'Pengesahan', icon: 'verified', path: 'modules/e-rkas/8._pengesahan_verifikator/code.html' },
        { id: '9._arsip_dokumen', label: 'Arsip Dokumen', icon: 'folder_open', path: 'modules/e-rkas/9._arsip_dokumen/code.html' },
        { id: '10._pengaturan_erkas', label: 'Pengaturan', icon: 'settings', path: 'modules/e-rkas/10._pengaturan_erkas/code.html', isSettings: true }
      ]
    },
    {
      id: 'daftar-belanja',
      shortTitle: 'Daftar Belanja',
      title: 'Daftar Belanja Barang & Aset (SIPLah)',
      category: 'Keuangan & BOSP',
      icon: 'shopping_bag',
      accent: '#1e3a8a',
      accentBg: '#eff6ff',
      designName: 'SIPLah BOSP Ledger',
      description: 'Pencatatan transaksi belanja barang & modal aset sekolah (SIPLah/BOSP), modal input/edit, konfirmasi hapus, dan pratinjau cetak F4.',
      defaultScreen: 'daftar_belanja',
      hasOwnSettings: false,
      settingsNote: 'Sidebar memiliki tautan "Inventaris / KIB" (dapat terhubung ke SIBAS) dan "Pengaturan" (diarahkan ke Pengaturan Terpusat).',
      screens: [
        { id: 'daftar_belanja', label: 'Daftar Belanja', icon: 'receipt_long', path: 'modules/daftar-belanja/daftar_belanja/code.html' },
        { id: 'modal_tambah_edit_belanja', label: 'Form Tambah / Edit', icon: 'add_box', path: 'modules/daftar-belanja/modal_tambah_edit_belanja/code.html' },
        { id: 'konfirmasi_hapus', label: 'Konfirmasi Hapus', icon: 'delete_outline', path: 'modules/daftar-belanja/konfirmasi_hapus/code.html' },
        { id: 'cetak_f4_preview', label: 'Pratinjau Cetak F4', icon: 'print', path: 'modules/daftar-belanja/cetak_f4_preview/code.html' }
      ]
    },
    {
      id: 'amprah-kwitansi',
      shortTitle: 'Amprah & Kwitansi',
      title: 'Amprah & Kwitansi Sekolah',
      category: 'Keuangan & BOSP',
      icon: 'payments',
      accent: '#003441',
      accentBg: '#ecfeff',
      designName: 'Editorial Civic Ledger',
      description: 'Pengelolaan amprah pembayaran honor/kegiatan (dengan hitung PPh 21), kwitansi BPU, daftar pegawai, laporan, dan pengaturan penomoran.',
      defaultScreen: 'beranda_dashboard',
      hasOwnSettings: true,
      settingsNote: 'Memiliki "Pengaturan Sekolah" (Identitas, Pejabat Kepsek & Bendahara, Pola Nomor Kwitansi/BPU, Logo Kop) dan "Daftar Pegawai".',
      screens: [
        { id: 'beranda_dashboard', label: 'Beranda', icon: 'dashboard', path: 'modules/amprah-kwitansi/beranda_dashboard/code.html' },
        { id: 'amprah_daftar_form', label: 'Amprah Pembayaran', icon: 'request_quote', path: 'modules/amprah-kwitansi/amprah_daftar_form/code.html' },
        { id: 'kwitansi', label: 'Kwitansi', icon: 'receipt', path: 'modules/amprah-kwitansi/kwitansi/code.html' },
        { id: 'dokumentasi', label: 'Ruang Dokumentasi', icon: 'photo_library', path: 'modules/amprah-kwitansi/dokumentasi/code.html' },
        { id: 'daftar_pegawai', label: 'Daftar Pegawai', icon: 'groups', path: 'modules/amprah-kwitansi/daftar_pegawai/code.html' },
        { id: 'laporan', label: 'Laporan', icon: 'summarize', path: 'modules/amprah-kwitansi/laporan/code.html' },
        { id: 'pengaturan', label: 'Pengaturan', icon: 'settings', path: 'modules/amprah-kwitansi/pengaturan/code.html', isSettings: true }
      ]
    },
    {
      id: 'sibas-aset',
      shortTitle: 'SIBAS Aset',
      title: 'SIBAS — Inventaris Aset Sekolah',
      category: 'Sarana & Aset',
      icon: 'inventory_2',
      accent: '#022448',
      accentBg: '#f0f9ff',
      designName: 'Academic Asset Ledger',
      description: 'Dashboard rekapitulasi aset, buku induk inventaris sekolah, Kartu Inventaris Ruangan (KIR) per ruangan, dan cetak KIR resmi.',
      defaultScreen: 'dashboard_rekapitulasi',
      hasOwnSettings: false,
      settingsNote: 'Menu Pengaturan di sidebar SIBAS belum memiliki layar khusus; diarahkan ke Usulan Pengaturan Terpusat.',
      screens: [
        { id: 'dashboard_rekapitulasi', label: 'Dashboard Rekapitulasi', icon: 'analytics', path: 'modules/sibas-aset/dashboard_rekapitulasi/code.html' },
        { id: 'data_inventaris_buku_induk', label: 'Buku Induk Inventaris', icon: 'inventory', path: 'modules/sibas-aset/data_inventaris_buku_induk/code.html' },
        { id: 'kir_per_ruangan', label: 'KIR per Ruangan', icon: 'meeting_room', path: 'modules/sibas-aset/kir_per_ruangan/code.html' },
        { id: 'cetak_kir', label: 'Cetak KIR', icon: 'print', path: 'modules/sibas-aset/cetak_kir/code.html' }
      ]
    },
    {
      id: 'surat-sekolah',
      shortTitle: 'Surat Menyurat',
      title: 'Surat Menyurat Sekolah v2.0',
      category: 'Tata Usaha',
      icon: 'mail',
      accent: '#0047b0',
      accentBg: '#eff6ff',
      designName: 'Civic Correspondence',
      description: 'Dashboard persuratan, pembuat surat & pratinjau draf, cetak satuan/massal, arsip surat masuk & keluar, buku agenda, dan pratinjau kop.',
      defaultScreen: 'dashboard_surat_sekolah_v2.0',
      hasOwnSettings: true,
      settingsNote: 'Memiliki "Pengaturan Sekolah & Pratinjau Kop" (Kop Instansi/Dinas, NPSN, Kepsek, URL QR Verifikasi, Template).',
      screens: [
        { id: 'dashboard_surat_sekolah_v2.0', label: 'Dashboard', icon: 'space_dashboard', path: 'modules/surat-sekolah/dashboard_surat_sekolah_v2.0/code.html' },
        { id: 'buat_surat_form_pratinjau_draf', label: 'Buat Surat', icon: 'edit_note', path: 'modules/surat-sekolah/buat_surat_form_pratinjau_draf/code.html' },
        { id: 'cetak_surat_cetak_massal', label: 'Cetak Surat', icon: 'print', path: 'modules/surat-sekolah/cetak_surat_cetak_massal/code.html' },
        { id: 'arsip_surat_masuk_catat_surat_masuk', label: 'Surat Masuk', icon: 'move_to_inbox', path: 'modules/surat-sekolah/arsip_surat_masuk_catat_surat_masuk/code.html' },
        { id: 'arsip_surat_keluar', label: 'Surat Keluar', icon: 'outbox', path: 'modules/surat-sekolah/arsip_surat_keluar/code.html' },
        { id: 'grafik_statistik_buku_agenda', label: 'Statistik & Agenda', icon: 'bar_chart', path: 'modules/surat-sekolah/grafik_statistik_buku_agenda/code.html' },
        { id: 'kelola_template', label: 'Kelola Template', icon: 'description', path: 'modules/surat-sekolah/kelola_template/code.html' },
        { id: 'pengaturan_sekolah_pratinjau_kop', label: 'Pengaturan & Kop', icon: 'settings', path: 'modules/surat-sekolah/pengaturan_sekolah_pratinjau_kop/code.html', isSettings: true }
      ]
    },
    {
      id: 'kkg-kkks',
      shortTitle: 'KKG & KKKS',
      title: 'Manajemen KKG & KKKS',
      category: 'Komunitas Gugus',
      icon: 'diversity_3',
      accent: '#001a47',
      accentBg: '#f0f4ff',
      designName: 'Aplikasi Manajemen KKG dan KKKS',
      description: 'Portal gugus kerja guru & kepala sekolah: beranda, kalender kegiatan, data sekolah & guru, materi & tutor, dokumentasi, kepengurusan, dan laporan.',
      defaultScreen: 'beranda_kkg_kkks',
      hasOwnSettings: true,
      settingsNote: 'Memiliki "Pengaturan KKG/KKKS" (Profil Pengguna/Peran Gugus, Preferensi Notifikasi H-1/Email, Akun Terhubung) — bersifat personal & gugus.',
      screens: [
        { id: 'beranda_kkg_kkks', label: 'Beranda', icon: 'home', path: 'modules/kkg-kkks/beranda_kkg_kkks/code.html' },
        { id: 'kalender_kkg_kkks', label: 'Kalender', icon: 'calendar_today', path: 'modules/kkg-kkks/kalender_kkg_kkks/code.html' },
        { id: 'data_sekolah_guru_kkg_kkks', label: 'Data Sekolah & Guru', icon: 'school', path: 'modules/kkg-kkks/data_sekolah_guru_kkg_kkks/code.html' },
        { id: 'materi_tutor_kkg_kkks', label: 'Materi & Tutor', icon: 'menu_book', path: 'modules/kkg-kkks/materi_tutor_kkg_kkks/code.html' },
        { id: 'dokumentasi_kkg_kkks', label: 'Dokumentasi', icon: 'photo_library', path: 'modules/kkg-kkks/dokumentasi_kkg_kkks/code.html' },
        { id: 'kepengurusan_kkg_kkks', label: 'Kepengurusan', icon: 'account_tree', path: 'modules/kkg-kkks/kepengurusan_kkg_kkks/code.html' },
        { id: 'laporan_kkg_kkks', label: 'Laporan', icon: 'assessment', path: 'modules/kkg-kkks/laporan_kkg_kkks/code.html' },
        { id: 'pengaturan_kkg_kkks', label: 'Pengaturan', icon: 'settings', path: 'modules/kkg-kkks/pengaturan_kkg_kkks/code.html', isSettings: true }
      ]
    },
    {
      id: 'sppd-sekolah',
      shortTitle: 'SPPD Sekolah',
      title: 'SPPD Sekolah — Perjalanan Dinas & DPR',
      category: 'Keuangan & BOSP',
      icon: 'luggage',
      accent: '#0f766e',
      accentBg: '#f0fdfa',
      designName: 'SPPD Sekolah Terpadu',
      description: 'Pengelolaan Surat Tugas, Lembar SPPD Depan–Belakang (Visum), Rincian Biaya SBU/Perbup, Kwitansi & Daftar Pengeluaran Riil (DPR), Laporan Hasil, serta Buku Rekap Excel.',
      defaultScreen: 'dashboard_sppd',
      hasOwnSettings: true,
      settingsNote: 'Identitas Sekolah, Kop 2 Logo, Pejabat (Kepsek & Bendahara), dan Master SDM otomatis ditarik dari Pengaturan Terpusat. Tarif SBU/Perbup & pola nomor diatur di Pengaturan Tarif SPPD.',
      screens: [
        { id: 'dashboard_sppd', label: 'Daftar SPPD', icon: 'dashboard', path: 'modules/sppd-sekolah/dashboard_sppd/code.html' },
        { id: 'buat_edit_sppd', label: 'Buat / Edit SPPD', icon: 'post_add', path: 'modules/sppd-sekolah/buat_edit_sppd/code.html' },
        { id: 'cetak_st_sppd', label: 'Cetak ST & SPPD', icon: 'print', path: 'modules/sppd-sekolah/cetak_st_sppd/code.html' },
        { id: 'kwitansi_dpr', label: 'Kwitansi & DPR', icon: 'receipt_long', path: 'modules/sppd-sekolah/kwitansi_dpr/code.html' },
        { id: 'laporan_rekap_sppd', label: 'Laporan & Rekap', icon: 'summarize', path: 'modules/sppd-sekolah/laporan_rekap_sppd/code.html' },
        { id: 'pengaturan_tarif_sppd', label: 'Tarif SBU & Pola', icon: 'tune', path: 'modules/sppd-sekolah/pengaturan_tarif_sppd/code.html', isSettings: true }
      ]
    },
    {
      id: 'presensi-kegiatan',
      shortTitle: 'Presensi Kegiatan',
      title: 'Presensi Kegiatan Online (Android & Windows)',
      category: 'Kegiatan & Pembinaan',
      icon: 'face_retouching_natural',
      accent: '#0d9488',
      accentBg: '#f0fdfa',
      designName: 'Presensi Kegiatan Online Terpadu',
      description: 'Master Pelatih (+Paraf Klik), Master Peserta (+Scan Wajah AI), Jadwal Kegiatan, Daftar Hadir Pelatih & Peserta, Dokumentasi, dan Laporan Siap Cetak terhubung Android & Windows.',
      defaultScreen: 'dashboard',
      hasOwnSettings: false,
      settingsNote: 'Kop Surat, Logo Kiri/Kanan, Identitas Sekolah, dan Kepala Sekolah untuk Laporan Cetak ditarik otomatis dari Pengaturan Terpusat SIMAS.',
      screens: [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=dashboard' },
        { id: 'master-pelatih', label: '1. Master Pelatih', icon: 'badge', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=master-pelatih' },
        { id: 'master-peserta', label: '2. Master Peserta', icon: 'groups', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=master-peserta' },
        { id: 'jadwal', label: '3. Jadwal Kegiatan', icon: 'calendar_month', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=jadwal' },
        { id: 'hadir-pelatih', label: '4. Hadir Pelatih', icon: 'draw', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=hadir-pelatih' },
        { id: 'hadir-peserta', label: '5. Scan Wajah Peserta', icon: 'face', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=hadir-peserta' },
        { id: 'dokumentasi', label: '6. Dokumentasi', icon: 'photo_camera', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=dokumentasi' },
        { id: 'laporan', label: '7. Laporan & Cetak', icon: 'print', path: 'presensi-kegiatan-app/index.html?embed=simas&tab=laporan' }
      ]
    }
  ],

  /**
   * Usulan Penyesuaian Pengaturan Terpusat (diajukan untuk persetujuan pengguna)
   */
  settingsProposals: [
    {
      id: 'prop-identitas',
      priority: 'Tinggi',
      title: '1. Sentralisasi Identitas Sekolah & Kop Resmi (Single Source of Truth)',
      affectedModules: ['Generator PBD', 'Amprah & Kwitansi', 'Surat Menyurat', 'e-RKAS', 'Daftar Belanja', 'SIBAS Aset'],
      overlapSummary: 'Nama Sekolah, NPSN, Alamat, Dinas Pendidikan, Kop Baris 1–2, dan Logo Sekolah saat ini tersebar terpisah di 3 layar pengaturan berbeda dan di-hardcode di 4 modul lainnya.',
      recommendation: 'Jadikan 1 formulir "Profil & Kop Sekolah Global" di Pengaturan Terpusat. Seluruh layar cetak (F4 Belanja, Kwitansi, KIR SIBAS, Surat Resmi, Dokumen PBD/RKAS) otomatis menarik data dari satu sumber ini.',
      keepModuleSpecific: 'Pertahankan pratinjau visual Kop Surat pada modul Surat Menyurat sebagai mode preview.'
    },
    {
      id: 'prop-pejabat',
      priority: 'Tinggi',
      title: '2. Penyatuan Pejabat Penandatangan & Master Pegawai/Guru',
      affectedModules: ['Amprah & Kwitansi', 'Generator PBD', 'Surat Menyurat', 'SIBAS Aset', 'Daftar Belanja', 'KKG & KKKS'],
      overlapSummary: 'Data Kepala Sekolah + NIP muncul di 4 modul; Bendahara BOS di Amprah/RKAS/Belanja; Ketua Komite di PBD; Pengurus Barang di SIBAS; Daftar Pegawai (Amprah) bertumpuk dengan Data Guru (KKG/KKKS).',
      recommendation: 'Buat "Master SDM & Pejabat Penandatangan" terpusat (Kepala Sekolah, Bendahara BOSP, Pengurus Barang/Aset, Ketua Komite, Operator/TU, dan tabel Pegawai/PTK). Modul KKG/KKKS cukup menarik data PTK sekolah sendiri + menambahkan data sekolah anggota gugus.',
      keepModuleSpecific: 'Pertahankan jabatan khusus gugus (Ketua/Sekretaris KKG/KKKS) di modul KKG & KKKS.'
    },
    {
      id: 'prop-anggaran',
      priority: 'Tinggi',
      title: '3. Sinkronisasi Tahun Anggaran Aktif & Pagu BOSP Lintas Modul Keuangan',
      affectedModules: ['Generator PBD', 'e-RKAS', 'Daftar Belanja', 'Amprah & Kwitansi', 'SIBAS Aset'],
      overlapSummary: 'Tahun Anggaran & Pagu BOSP diinput manual di PBD (Langkah 2) terpisah dari e-RKAS, Daftar Belanja SIPLah, dan Amprah.',
      recommendation: 'Tambahkan sakelar "Tahun Anggaran Aktif (mis. 2026)" dan "Pagu BOSP (Reguler/Kinerja/Daerah/SiLPA)" di Pengaturan Global agar semua dashboard keuangan, BKU, dan perolehan aset tahun berjalan selalu konsisten.',
      keepModuleSpecific: 'Pertahankan pilihan sumber dana per transaksi pada e-RKAS & Daftar Belanja.'
    },
    {
      id: 'prop-penomoran',
      priority: 'Sedang',
      title: '4. Pusat Format Penomoran Dokumen & URL Verifikasi QR',
      affectedModules: ['Amprah & Kwitansi', 'Surat Menyurat', 'SIBAS Aset', 'e-RKAS'],
      overlapSummary: 'Pola Nomor Kwitansi/BPU ada di Amprah, URL Verifikasi QR ada di Surat Sekolah, sementara nomor kode barang/KIR di SIBAS dan nomor arsip di e-RKAS belum memiliki pengaturan pola.',
      recommendation: 'Satukan seluruh format penomoran otomatis (Nomor Surat, Nomor BPU/Kwitansi, Kode Inventaris Barang, Kode Arsip RKAS) dan URL Frontend QR Verifikasi dalam satu tab "Penomoran & Verifikasi QR".',
      keepModuleSpecific: 'Pertahankan kode klasifikasi surat dinas (421.2/dst.) khusus di modul Surat Menyurat.'
    },
    {
      id: 'prop-integrasi-data',
      priority: 'Sedang',
      title: '5. Jembatan Alur Data Antar-Modul (Data Pipeline)',
      affectedModules: ['Generator PBD', 'e-RKAS', 'Daftar Belanja', 'Amprah & Kwitansi', 'SIBAS Aset'],
      overlapSummary: 'Saat ini 5 modul perencanaan-keuangan-aset berdiri sendiri padahal secara regulasi sekolah merupakan satu rantai kerja berurutan.',
      recommendation: 'Aktifkan opsi tombol "Kirim / Impor Antar-Modul": (a) Pra-ARKAS PBD → Kertas Kerja e-RKAS, (b) Belanja Modal di Daftar Belanja → otomatis masuk Buku Induk SIBAS, (c) Realisasi Amprah/Kwitansi → tercatat di BKU e-RKAS.',
      keepModuleSpecific: 'Setiap modul tetap dapat dipakai mandiri (input manual tetap dibuka).'
    },
    {
      id: 'prop-tampilan-akses',
      priority: 'Opsional',
      title: '6. Harmonisasi Tema Visual, Role Pengguna & Notifikasi',
      affectedModules: ['Semua 7 Modul (khususnya Amprah & KKG/KKKS)'],
      overlapSummary: '6 modul memakai nuansa Biru Institusional + Inter/Plus Jakarta Sans, sedangkan Amprah memakai Editorial Deep Teal + Cream + Playfair Display. Hak akses pengguna (Kepsek, Bendahara, Operator, Guru, Pengawas/Verifikator) dan notifikasi baru ada di KKG & Surat.',
      recommendation: 'Sediakan pilihan "Mode Tema: Pertahankan Identitas Tiap Modul (Default) vs Tema Institusional Seragam", ditambah Manajemen Pengguna & Role Terpusat (SSO 1 kali login untuk semua 7 menu utama).',
      keepModuleSpecific: 'Preferensi notifikasi personal gugus tetap dapat diatur masing-masing pengguna di Pengaturan Profil.'
    }
  ]
};
