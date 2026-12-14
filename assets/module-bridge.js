/**
 * SIMAS Terpadu — Module Navigation, Live Settings Sync, Theme, Pipeline & Interactive Action Bridge
 * Dimuat non-invasif di seluruh 44 layar modul agar:
 * 1. Navigasi internal Stitch (sidebar/nav/tombol aksi & tombol ikon title/aria-label) aktif berpindah layar.
 * 2. Tombol kerja e-RKAS (Aktivasi/Edit Kertas Kerja, + Tambah Kegiatan, Perbarui Referensi, BKU, Pengesahan, Cetak) berfungsi penuh.
 * 3. Identitas sekolah, pejabat, pagu BOSP, pola penomoran & URL QR tersinkronisasi live.
 * 4. Harmonisasi tema & impor data lintas modul bekerja real-time tanpa mengurangi struktur asli layar.
 */
(function () {
  if (window.__SIMAS_BRIDGE_INITIALIZED__) return;
  window.__SIMAS_BRIDGE_INITIALIZED__ = true;

  const pathParts = decodeURIComponent(window.location.pathname).replace(/\\/g, '/').split('/');
  const modIdx = pathParts.lastIndexOf('modules');
  const currentModuleId = modIdx >= 0 ? pathParts[modIdx + 1] : '';
  const currentScreenId = modIdx >= 0 ? pathParts[modIdx + 2] : '';

  const normalize = (str) =>
    (str || '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  function getCleanText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.material-symbols-outlined, .material-icons, svg, .sr-only').forEach((n) => n.remove());
    const visible = normalize(clone.textContent);
    if (visible) return visible;
    // Fallback untuk tombol ikon saja (mis. Edit Kertas Kerja, Lihat RKAS, Cetak Draf)
    return normalize(el.getAttribute('title') || el.getAttribute('aria-label') || '');
  }

  function showInlineToast(msg, isWarn) {
    let el = document.getElementById('simas-bridge-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'simas-bridge-toast';
      el.style.cssText =
        'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:10000;padding:10px 18px;border-radius:10px;font-family:"Plus Jakarta Sans",Inter,sans-serif;font-size:12.5px;font-weight:700;color:#fff;box-shadow:0 12px 28px rgba(15,23,42,.28);transition:opacity .2s ease;';
      document.body.appendChild(el);
    }
    el.style.background = isWarn ? '#b45309' : '#0b1c36';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(window.__simasBridgeToastTimer);
    window.__simasBridgeToastTimer = setTimeout(() => {
      el.style.opacity = '0';
    }, 3000);
  }

  // Peta navigasi internal per modul
  const MODULE_ROUTES = {
    'amprah-kwitansi': [
      { match: ['beranda'], screen: 'beranda_dashboard' },
      { match: ['amprah'], screen: 'amprah_daftar_form' },
      { match: ['kwitansi'], screen: 'kwitansi' },
      { match: ['ruang dokumentasi', 'dokumentasi'], screen: 'dokumentasi' },
      { match: ['daftar pegawai', 'pegawai'], screen: 'daftar_pegawai' },
      { match: ['laporan'], screen: 'laporan' },
      { match: ['pengaturan'], screen: 'pengaturan' }
    ],
    'daftar-belanja': [
      { match: ['dashboard'], module: 'e-rkas', screen: '1._penganggaran_home' },
      { match: ['daftar belanja', 'batal', 'kembali', 'tutup'], screen: 'daftar_belanja' },
      { match: ['inventaris / kib', 'inventaris', 'kib'], module: 'sibas-aset', screen: 'data_inventaris_buku_induk' },
      { match: ['+ tambah belanja', 'tambah belanja', 'tambah data'], screen: 'modal_tambah_edit_belanja' },
      { match: ['pratinjau cetak', 'cetak f4 (folio)', 'cetak f4'], screen: 'cetak_f4_preview' },
      { match: ['pengaturan'], action: 'OPEN_GLOBAL_SETTINGS' }
    ],
    'e-rkas': [
      { match: ['kembali ke penganggaran', 'penganggaran'], screen: '1._penganggaran_home' },
      { match: ['aktivasi kertas kerja', 'edit kertas kerja', 'menyusun kertas kerja', 'kembali ke halaman menyusun', 'kertas kerja', 'aktifkan kertas kerja', 'buka kertas kerja', 'isi kertas kerja'], screen: '2._menyusun_kertas_kerja' },
      { match: ['lihat rkas', 'grafik proporsi', 'review'], screen: '3._review_grafik_proporsi' },
      { match: ['pergeseran', 'perubahan'], screen: '4._editor_pergeseran_perubahan' },
      { match: ['penatausahaan'], screen: '5._penatausahaan_bku' },
      { match: ['buka bku', 'kelola bku', 'lembar bku', 'buku kas umum (bku)', 'buku kas umum'], screen: '6._lembar_bku_bulanan' },
      { match: ['+ tambah pembelanjaan', 'tambah pembelanjaan', 'catat pengeluaran', 'input belanja'], screen: '7._wizard_tambah_pembelanjaan' },
      { match: ['ajukan pengesahan', 'pengesahan'], screen: '8._pengesahan_verifikator' },
      { match: ['arsip'], screen: '9._arsip_dokumen' },
      { match: ['pengaturan'], screen: '10._pengaturan_erkas' }
    ],
    'generator-pbd': [
      { match: ['1. upload', 'upload'], screen: '1._upload_rapor_pendidikan' },
      { match: ['2. identitas', 'identitas sekolah'], screen: '2._identitas_sekolah' },
      { match: ['3. matriks rkjm', 'matriks rkjm', 'rkjm'], screen: '3._matriks_rkjm_4_tahun' },
      { match: ['4. rkt', 'rkt'], screen: '4._rkt' },
      { match: ['5. kertas kerja', 'pra-arkas', 'pra arkas'], screen: '5._kertas_kerja_pra_arkas' },
      { match: ['6. unduh', 'unduh dokumen'], screen: '6._unduh_dokumen' }
    ],
    'kkg-kkks': [
      { match: ['beranda'], screen: 'beranda_kkg_kkks' },
      { match: ['kalender', 'lihat semua'], screen: 'kalender_kkg_kkks' },
      { match: ['data sekolah', 'data'], screen: 'data_sekolah_guru_kkg_kkks' },
      { match: ['materi & tutor', 'materi'], screen: 'materi_tutor_kkg_kkks' },
      { match: ['dokumentasi'], screen: 'dokumentasi_kkg_kkks' },
      { match: ['kepengurusan'], screen: 'kepengurusan_kkg_kkks' },
      { match: ['laporan'], screen: 'laporan_kkg_kkks' },
      { match: ['pengaturan'], screen: 'pengaturan_kkg_kkks' },
      { match: ['keluar'], action: 'NAVIGATE_HOME' }
    ],
    'surat-sekolah': [
      { match: ['dashboard'], screen: 'dashboard_surat_sekolah_v2.0' },
      { match: ['+ buat surat baru', '+ buat surat', 'buat surat baru', 'buat surat'], screen: 'buat_surat_form_pratinjau_draf' },
      { match: ['cetak surat'], screen: 'cetak_surat_cetak_massal' },
      { match: ['catat surat masuk', 'surat masuk'], screen: 'arsip_surat_masuk_catat_surat_masuk' },
      { match: ['surat keluar', 'lihat semua'], screen: 'arsip_surat_keluar' },
      { match: ['grafik statistik', 'buku agenda'], screen: 'grafik_statistik_buku_agenda' },
      { match: ['kelola template'], screen: 'kelola_template' },
      { match: ['pengaturan'], screen: 'pengaturan_sekolah_pratinjau_kop' },
      { match: ['pengguna', 'data referensi'], action: 'OPEN_GLOBAL_SETTINGS' }
    ],
    'sibas-aset': [
      { match: ['dashboard', 'rekap kondisi'], screen: 'dashboard_rekapitulasi' },
      { match: ['data inventaris', 'buku induk'], screen: 'data_inventaris_buku_induk' },
      { match: ['kir per ruangan'], screen: 'kir_per_ruangan' },
      { match: ['cetak kir'], screen: 'cetak_kir' },
      { match: ['pengaturan'], action: 'OPEN_GLOBAL_SETTINGS' }
    ],
    'sppd-sekolah': [
      { match: ['daftar sppd', 'beranda'], screen: 'dashboard_sppd' },
      { match: ['buat sppd', 'edit sppd'], screen: 'buat_edit_sppd' },
      { match: ['cetak st', 'lembar sppd'], screen: 'cetak_st_sppd' },
      { match: ['kwitansi', 'pengeluaran riil', 'dpr'], screen: 'kwitansi_dpr' },
      { match: ['laporan', 'buku rekap'], screen: 'laporan_rekap_sppd' },
      { match: ['tarif sbu', 'pengaturan tarif'], screen: 'pengaturan_tarif_sppd' },
      { match: ['pengaturan pusat'], action: 'OPEN_GLOBAL_SETTINGS' }
    ]
  };

  function postToShell(payload) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(Object.assign({ source: 'SIMAS_MODULE_BRIDGE' }, payload), '*');
    }
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRupiah(num) {
    return 'Rp' + Math.round(Number(num) || 0).toLocaleString('id-ID');
  }

  // =========================================================================
  // MODAL INTERAKTIF TAMBAH KEGIATAN / URAIAN UNTUK e-RKAS KERTAS KERJA
  // =========================================================================
  const ERKAS_ADDED_ROWS_KEY = 'simas_erkas_kk_rows_v1';

  function loadAddedErkasRows() {
    try {
      const raw = sessionStorage.getItem(ERKAS_ADDED_ROWS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveAddedErkasRows(rows) {
    try {
      sessionStorage.setItem(ERKAS_ADDED_ROWS_KEY, JSON.stringify(rows));
    } catch { /* ignore */ }
  }

  function appendErkasRowToDom(item) {
    const tbody = document.getElementById('kertas-kerja-body') || document.querySelector('table tbody');
    if (!tbody) return;
    tbody.querySelectorAll('[data-simas-empty]').forEach((n) => n.remove());
    const rowNo = tbody.querySelectorAll('tr').length + 1;
    const total = (Number(item.jumlah) || 1) * (Number(item.harga) || 0);
    const tr = document.createElement('tr');
    tr.className = 'bg-blue-50/70 border-l-4 border-blue-600 transition-colors';
    tr.setAttribute('data-month', item.bulan || 'Januari');
    tr.innerHTML = `
      <td class="py-2.5 px-3 text-center text-on-surface-variant tabular-nums">${rowNo}</td>
      <td class="py-2.5 px-3"><span class="inline-block px-2 py-0.5 rounded-full bg-info-bg text-info font-badge text-badge">${escapeHtml(item.program)}</span></td>
      <td class="py-2.5 px-3">${escapeHtml(item.kegiatan)}</td>
      <td class="py-2.5 px-3 text-on-surface-variant">${escapeHtml(item.rekening)}</td>
      <td class="py-2.5 px-3">${escapeHtml(item.uraian)} <span class="text-xs text-blue-700 font-semibold">(${escapeHtml(item.bulan)})</span></td>
      <td class="py-2.5 px-3 text-right tabular-nums">${escapeHtml(item.jumlah)}</td>
      <td class="py-2.5 px-3">${escapeHtml(item.satuan)}</td>
      <td class="py-2.5 px-3 text-right tabular-nums">${formatRupiah(item.harga)}</td>
      <td class="py-2.5 px-3 text-right font-body-semibold tabular-nums">${formatRupiah(total)}</td>
      <td class="py-2.5 px-3 text-center"><button aria-label="Aksi baris ${rowNo}" class="p-1 rounded hover:bg-neutral-bg text-on-surface-variant" type="button">…</button></td>
    `;
    tbody.appendChild(tr);
    if (latestSyncedState) applyBudgetSync(latestSyncedState);
  }

  function hydrateAddedErkasRows() {
    if (currentModuleId !== 'e-rkas' || currentScreenId !== '2._menyusun_kertas_kerja') return;
    const rows = loadAddedErkasRows();
    rows.forEach(appendErkasRowToDom);
  }

  // =========================================================================
  // DATA REFERENSI RESMI ARKAS / BOSP (Program -> Kegiatan -> Rekening -> SSH)
  // =========================================================================
  const ERKAS_REF_KEGIATAN = {
    '01. Standar Kompetensi Lulusan': [
      '01.01.01 - Pelaksanaan Lomba Akademik & Non-Akademik (OSN/FLS2N/O2SN)',
      '01.01.02 - Pengayaan & Penguatan Literasi Numerasi Peserta Didik'
    ],
    '02. Standar Isi': [
      '02.02.01 - Pengembangan Perpustakaan & Pojok Baca Kelas',
      '02.03.01 - Penyusunan Kurikulum Operasional Satuan Pendidikan (KOSP)',
      '02.03.02 - Pengadaan Buku Teks Utama & Buku Pendamping Kurikulum Merdeka'
    ],
    '03. Standar Proses': [
      '03.03.01 - Pelaksanaan Kegiatan Pembelajaran dan Ekstrakurikuler',
      '03.03.04 - Pengadaan Alat Tulis Kantor & Bahan Habis Pakai Pembelajaran',
      '03.03.06 - Pelaksanaan Penerimaan Peserta Didik Baru (PPDB / SPMB)'
    ],
    '04. Standar PTK': [
      '04.06.01 - Peningkatan Kompetensi Guru melalui KKG / Workshop / IHT',
      '04.06.05 - Pengembangan Profesi Pendidik dan Tenaga Kependidikan'
    ],
    '05. Standar Sarpras': [
      '05.08.01 - Pemeliharaan Sarana dan Prasarana Sekolah (Ringan/Sedang)',
      '05.08.04 - Pengadaan Peralatan TIK & Multimedia Pembelajaran',
      '05.08.07 - Pemeliharaan Alat Kantor, AC, Printer & Jaringan Sekolah'
    ],
    '06. Standar Pengelolaan': [
      '06.05.01 - Pelaksanaan Administrasi Kegiatan Sekolah & Rapat Kerja',
      '06.05.08 - Penyusunan Perencanaan Berbasis Data (PBD) & RKAS',
      '06.07.01 - Pembayaran Langganan Daya dan Jasa (Listrik, Internet, Air)'
    ],
    '07. Standar Pembiayaan': [
      '07.12.01 - Pembayaran Honorarium Guru Honorer (Non-ASN Terdaftar Dapodik)',
      '07.12.02 - Pembayaran Honorarium Tenaga Kependidikan / Operator / Penjaga'
    ],
    '08. Standar Penilaian': [
      '08.04.01 - Pelaksanaan Asesmen Nasional Berbasis Komputer (ANBK)',
      '08.04.06 - Pelaksanaan Sumatif Tengah Semester (STS) & Akhir Semester (SAS)'
    ]
  };

  const ERKAS_REF_REKENING = [
    {
      kode: '5.1.02.01.01.0024 - Belanja Alat/Bahan untuk Kegiatan Kantor-Alat Tulis Kantor',
      ssh: [
        { uraian: 'Kertas HVS A4 80gr (Sinar Dunia / setara)', satuan: 'Rim', harga: 55000 },
        { uraian: 'Kertas HVS F4 / Folio 70gr', satuan: 'Rim', harga: 58000 },
        { uraian: 'Spidol Whiteboard Snowman / setara (isi 12)', satuan: 'Kotak', harga: 96000 },
        { uraian: 'Tinta Printer Original Epson 003 (Black/Cyan/Magenta/Yellow)', satuan: 'Botol', harga: 95000 },
        { uraian: 'Map Snellhecter / Map Kertas Folio (isi 50)', satuan: 'Pak', harga: 45000 },
        { uraian: 'Pulpen / Pena Gel Standar (isi 12)', satuan: 'Kotak', harga: 30000 }
      ]
    },
    {
      kode: '5.1.02.01.01.0026 - Belanja Alat/Bahan untuk Kegiatan Kantor-Bahan Cetak',
      ssh: [
        { uraian: 'Penggandaan / Fotokopi Naskah Soal Asesmen (STS/SAS)', satuan: 'Lembar', harga: 300 },
        { uraian: 'Cetak Spanduk / Banner Kegiatan Sekolah (Flexi 280gr)', satuan: 'Meter', harga: 35000 },
        { uraian: 'Cetak Sampul Rapor Kurikulum Merdeka (Map Hotprint)', satuan: 'Buah', harga: 45000 },
        { uraian: 'Cetak Formulir & Buku Administrasi Sekolah', satuan: 'Eksemplar', harga: 25000 }
      ]
    },
    {
      kode: '5.1.02.01.01.0030 - Belanja Alat/Bahan untuk Kegiatan Kantor-Perabot & Kebersihan',
      ssh: [
        { uraian: 'Paket Alat Kebersihan Kelas (Sapu, Pel, Pengki, Tempat Sampah)', satuan: 'Paket', harga: 175000 },
        { uraian: 'Cairan Pembersih Lantai & Disinfektan Sekolah (4 Liter)', satuan: 'Jerigen', harga: 65000 },
        { uraian: 'Penghapus Papan Tulis Whiteboard Magnetik', satuan: 'Buah', harga: 15000 }
      ]
    },
    {
      kode: '5.1.02.01.01.0052 - Belanja Makanan dan Minuman Rapat',
      ssh: [
        { uraian: 'Snack / Kudapan Rapat Kerja, PBD, KKG & Komite Sekolah', satuan: 'Kotak', harga: 15000 },
        { uraian: 'Nasi Kotak Kegiatan Workshop / IHT / ANBK', satuan: 'Kotak', harga: 35000 },
        { uraian: 'Air Mineral Kemasan Gelas / Botol Rapat', satuan: 'Dus', harga: 38000 }
      ]
    },
    {
      kode: '5.1.02.02.01.0013 - Belanja Jasa Tenaga Pendidikan',
      ssh: [
        { uraian: 'Honorarium Guru Honorer Non-ASN (Terdaftar Dapodik)', satuan: 'Orang/Bulan', harga: 1500000 },
        { uraian: 'Honorarium Tenaga Kependidikan / Operator Sekolah', satuan: 'Orang/Bulan', harga: 1200000 },
        { uraian: 'Honorarium Pembina Ekstrakurikuler (Pramuka / Olahraga / Seni)', satuan: 'Pertemuan', harga: 100000 }
      ]
    },
    {
      kode: '5.1.02.02.01.0061 - Belanja Tagihan Listrik',
      ssh: [
        { uraian: 'Pembayaran Tagihan / Token Listrik PLN Sekolah (Bulanan)', satuan: 'Bulan', harga: 650000 }
      ]
    },
    {
      kode: '5.1.02.02.01.0063 - Belanja Kawat/Faksimili/Internet/TV Berlangganan',
      ssh: [
        { uraian: 'Langganan Internet Sekolah (IndiHome / Fiber 50–100 Mbps)', satuan: 'Bulan', harga: 450000 },
        { uraian: 'Paket Data Internet Cadangan Pelaksanaan ANBK', satuan: 'Paket', harga: 150000 }
      ]
    },
    {
      kode: '5.1.02.03.02.0117 - Belanja Pemeliharaan Alat Kantor dan Rumah Tangga',
      ssh: [
        { uraian: 'Servis Rutin & Isi Ulang Freon AC Ruang Kelas / Kantor', satuan: 'Unit', harga: 250000 },
        { uraian: 'Servis & Penggantian Suku Cadang Printer Sekolah', satuan: 'Unit', harga: 350000 },
        { uraian: 'Pemeliharaan & Servis Laptop / Komputer Lab ANBK', satuan: 'Unit', harga: 300000 }
      ]
    },
    {
      kode: '5.1.02.03.03.0001 - Belanja Pemeliharaan Bangunan Gedung',
      ssh: [
        { uraian: 'Pengecatan Dinding Ruang Kelas & Selasar Sekolah (Bahan + Upah)', satuan: 'Ruang', harga: 1850000 },
        { uraian: 'Perbaikan Ringan Atap Bocor, Plafon & Pintu Kelas', satuan: 'Paket', harga: 2250000 },
        { uraian: 'Perbaikan Sanitasi & Saluran Air Toilet Siswa', satuan: 'Unit', harga: 950000 }
      ]
    },
    {
      kode: '5.2.02.10.01.0002 - Belanja Modal Personal Computer (Alat & Mesin)',
      ssh: [
        { uraian: 'Laptop Pembelajaran / Administrasi (Core i3 / RAM 8GB / SSD 256GB)', satuan: 'Unit', harga: 6850000 },
        { uraian: 'Chromebook Pendidikan 11.6" / 14" (Standar Kemendikbud)', satuan: 'Unit', harga: 4950000 }
      ]
    },
    {
      kode: '5.2.02.10.02.0003 - Belanja Modal Peralatan Personal Computer',
      ssh: [
        { uraian: 'Printer Multifungsi EcoTank (Print/Scan/Copy) Epson L3210 / setara', satuan: 'Unit', harga: 2650000 },
        { uraian: 'LCD Proyektor Ruang Kelas (3600 Lumens HDMI)', satuan: 'Unit', harga: 5900000 }
      ]
    },
    {
      kode: '5.2.05.01.01.0001 - Belanja Modal Buku Umum',
      ssh: [
        { uraian: 'Buku Teks Utama Kurikulum Merdeka Kelas 1–6 (SIPLah)', satuan: 'Eksemplar', harga: 32000 },
        { uraian: 'Buku Teks Pendamping & Pengayaan Literasi Numerasi', satuan: 'Eksemplar', harga: 65000 },
        { uraian: 'Buku Bacaan Fiksi & Non-Fiksi Perpustakaan Sekolah', satuan: 'Eksemplar', harga: 48000 }
      ]
    }
  ];

  let __erkasCatalogCache = null;
  let __erkasCatalogSig = '';

  function getMergedErkasCatalog() {
    const rawKeg = (() => { try { return localStorage.getItem('simas_erkas_custom_kegiatan_v1') || ''; } catch { return ''; } })();
    const rawRek = (() => { try { return localStorage.getItem('simas_erkas_custom_rekening_v1') || ''; } catch { return ''; } })();
    const rawSsh = (() => { try { return localStorage.getItem('simas_erkas_custom_ssh_v1') || ''; } catch { return ''; } })();
    const sig =
      rawKeg.length + ':' + rawRek.length + ':' + rawSsh.length + ':' +
      rawKeg.slice(0, 24) + ':' + rawKeg.slice(-24) + ':' +
      rawRek.slice(0, 24) + ':' + rawRek.slice(-24) + ':' +
      rawSsh.slice(0, 24) + ':' + rawSsh.slice(-24);
    if (__erkasCatalogCache && __erkasCatalogSig === sig) return __erkasCatalogCache;

    // 1. Gabungkan Program/Kegiatan hasil impor CSV (v3 / v2 / array — hanya yang Berlaku) + bawaan
    const kegiatanMap = {};
    const kegSets = {};
    const csvKegSet = new Set();
    const csvProgSet = new Set();
    const kegKomponenMap = new Map();
    let csvKegCount = 0;

    if (rawKeg) {
      try {
        const parsedKeg = JSON.parse(rawKeg);
        let customKeg = [];
        if (Array.isArray(parsedKeg)) {
          customKeg = parsedKeg;
        } else if (parsedKeg && parsedKeg.v === 3 && Array.isArray(parsedKeg.progs) && Array.isArray(parsedKeg.rows)) {
          const progs = parsedKeg.progs;
          const komps = Array.isArray(parsedKeg.komps) ? parsedKeg.komps : [];
          customKeg = parsedKeg.rows.map((r) => ({
            kode: r[0] || '',
            kegiatan: r[1] || '',
            program: progs[r[2]] || '',
            komponen: komps[r[3]] || '',
            status: r[4] === 0 ? 'Tidak Berlaku' : 'Berlaku'
          }));
        } else if (parsedKeg && parsedKeg.v === 2 && Array.isArray(parsedKeg.progs) && Array.isArray(parsedKeg.rows)) {
          customKeg = parsedKeg.rows.map((r) => ({ program: parsedKeg.progs[r[0]] || '', kegiatan: r[1] || '', status: 'Berlaku' }));
        }
        for (let i = 0; i < customKeg.length; i++) {
          const ck = customKeg[i];
          if (!ck || ck.status === 'Tidak Berlaku') continue;
          const prog = String(ck.program || '00. Referensi CSV').trim() || '00. Referensi CSV';
          const kd = String(ck.kode || '').trim();
          const nm = String(ck.kegiatan || '').trim();
          const keg = kd && nm && !nm.toLowerCase().startsWith(kd.toLowerCase()) ? `${kd} - ${nm}` : (nm || kd);
          if (!keg) continue;
          if (!kegiatanMap[prog]) {
            kegiatanMap[prog] = [];
            kegSets[prog] = new Set();
          }
          const key = (prog + '|' + keg).toLowerCase();
          if (!kegSets[prog].has(keg.toLowerCase())) {
            kegSets[prog].add(keg.toLowerCase());
            kegiatanMap[prog].push(keg);
            csvKegSet.add(key);
            csvProgSet.add(prog);
            if (ck.komponen) kegKomponenMap.set(key, String(ck.komponen).trim());
            csvKegCount++;
          }
        }
      } catch { /* ignore */ }
    }

    Object.keys(ERKAS_REF_KEGIATAN).forEach((prog) => {
      if (!kegiatanMap[prog]) {
        kegiatanMap[prog] = [];
        kegSets[prog] = new Set();
      }
      ERKAS_REF_KEGIATAN[prog].forEach((keg) => {
        if (!kegSets[prog].has(keg.toLowerCase())) {
          kegSets[prog].add(keg.toLowerCase());
          kegiatanMap[prog].push(keg);
        }
      });
    });

    const allKegFlat = [];
    Object.keys(kegiatanMap).forEach((prog) => {
      const list = kegiatanMap[prog];
      for (let i = 0; i < list.length; i++) {
        const keg = list[i];
        const key = (prog + '|' + keg).toLowerCase();
        const fromCsv = csvKegSet.has(key);
        const komp = kegKomponenMap.get(key) || '';
        allKegFlat.push({
          program: prog,
          kegiatan: keg,
          komponen: komp,
          fromCsv,
          searchText: (prog + ' ' + keg + ' ' + komp).toLowerCase()
        });
      }
    });
    allKegFlat.sort((a, b) => (b.fromCsv ? 1 : 0) - (a.fromCsv ? 1 : 0));

    // 2. Gabungkan Kode Rekening bawaan + Tab Referensi Rekening CSV + Tab Referensi Barang/SSH CSV (O(N))
    const rekList = ERKAS_REF_REKENING.map((r) => ({
      kode: r.kode,
      ssh: r.ssh.map((u) => ({ uraian: u.uraian, satuan: u.satuan, harga: Number(u.harga) || 0, fromCsv: false })),
      hasCsv: false,
      fromCsvRek: false,
      csvCount: 0
    }));
    const rekIndex = new Map();
    const rekUraianSets = new Map();
    rekList.forEach((r) => {
      const prefix = r.kode.split(' - ')[0].trim().toLowerCase();
      rekIndex.set(prefix, r);
      const uSet = new Set();
      r.ssh.forEach((u) => uSet.add(String(u.uraian || '').trim().toLowerCase()));
      rekUraianSets.set(prefix, uSet);
    });

    // 2a. Referensi Kode Rekening CSV (simas_erkas_custom_rekening_v1)
    let csvRekCount = 0;
    if (rawRek) {
      try {
        const parsedRek = JSON.parse(rawRek);
        const customRek = Array.isArray(parsedRek)
          ? parsedRek
          : (parsedRek && parsedRek.v === 2 && Array.isArray(parsedRek.rows)
              ? parsedRek.rows.map((r) => ({
                  kode: r[0] || '',
                  nama: r[1] || '',
                  jenis: (parsedRek.jenisList && parsedRek.jenisList[r[2]]) || '',
                  status: r[3] === 0 ? 'Tidak Berlaku' : 'Berlaku'
                }))
              : []);
        for (let i = 0; i < customRek.length; i++) {
          const cr = customRek[i];
          if (!cr || cr.status === 'Tidak Berlaku') continue;
          const kd = String(cr.kode || '').trim();
          const nm = String(cr.nama || '').trim();
          const kodeFull = kd && nm && !nm.toLowerCase().startsWith(kd.toLowerCase()) ? `${kd} - ${nm}` : (nm || kd);
          if (!kodeFull) continue;
          const prefix = kodeFull.split(' - ')[0].trim().toLowerCase();
          let target = rekIndex.get(prefix);
          if (!target) {
            target = { kode: kodeFull, ssh: [], hasCsv: true, fromCsvRek: true, csvCount: 0 };
            rekIndex.set(prefix, target);
            rekUraianSets.set(prefix, new Set());
            rekList.push(target);
          } else {
            if (kodeFull.length > target.kode.length) target.kode = kodeFull;
            target.hasCsv = true;
            target.fromCsvRek = true;
          }
          csvRekCount++;
        }
      } catch { /* ignore */ }
    }

    // 2b. Referensi Barang / SSH CSV (simas_erkas_custom_ssh_v1)
    let csvSshCount = 0;
    const csvBuckets = new Map();
    if (rawSsh) {
      try {
        const parsedSsh = JSON.parse(rawSsh);
        const customSsh = Array.isArray(parsedSsh)
          ? parsedSsh
          : (parsedSsh && parsedSsh.v === 2 && Array.isArray(parsedSsh.reks) && Array.isArray(parsedSsh.rows)
              ? parsedSsh.rows.map((r) => ({
                  kode: parsedSsh.reks[r[0]] || '0.0.00 - Referensi Barang SSH',
                  uraian: r[1] || '',
                  satuan: r[2] || 'Unit',
                  harga: Number(r[3]) || 0,
                  status: r[4] === 0 ? 'Tidak Berlaku' : 'Berlaku'
                }))
              : []);
        for (let i = 0; i < customSsh.length; i++) {
          const cs = customSsh[i];
          if (!cs || !cs.uraian || cs.status === 'Tidak Berlaku') continue;
          const kodeFull = String(cs.kode || '0.0.00 - Referensi Barang SSH').trim();
          const uraian = String(cs.uraian).trim();
          if (!kodeFull || !uraian) continue;
          const prefix = kodeFull.split(' - ')[0].trim().toLowerCase();
          let target = rekIndex.get(prefix);
          if (!target) {
            target = { kode: kodeFull, ssh: [], hasCsv: true, fromCsvRek: false, csvCount: 0 };
            rekIndex.set(prefix, target);
            rekUraianSets.set(prefix, new Set());
            rekList.push(target);
          } else if (kodeFull.length > target.kode.length && !target.kode.includes(' - ') && kodeFull.includes(' - ')) {
            target.kode = kodeFull;
          }
          const uSet = rekUraianSets.get(prefix);
          const satuanStr = String(cs.satuan || 'Unit').trim() || 'Unit';
          const hargaNum = Number(cs.harga) || 0;
          const uKey = (uraian + '|' + satuanStr + '|' + hargaNum).toLowerCase();
          const itemObj = {
            uraian,
            satuan: satuanStr,
            harga: hargaNum,
            fromCsv: true
          };
          if (!uSet.has(uKey)) {
            uSet.add(uKey);
            if (!csvBuckets.has(prefix)) csvBuckets.set(prefix, []);
            csvBuckets.get(prefix).push(itemObj);
            target.hasCsv = true;
            target.csvCount++;
            csvSshCount++;
          }
        }
      } catch { /* ignore */ }
    }

    // Tempatkan item CSV di bagian atas tiap rekening agar langsung terlihat
    csvBuckets.forEach((items, prefix) => {
      const target = rekIndex.get(prefix);
      if (target && items.length) {
        target.ssh = items.concat(target.ssh);
      }
    });

    // Prioritaskan rekening yang memiliki data CSV di urutan atas dropdown
    rekList.sort((a, b) => {
      if (a.hasCsv !== b.hasCsv) return a.hasCsv ? -1 : 1;
      return b.csvCount - a.csvCount;
    });

    // Indeks datar lintas seluruh Kode Rekening untuk pencarian global instan
    const allSshFlat = [];
    for (let rIdx = 0; rIdx < rekList.length; rIdx++) {
      const r = rekList[rIdx];
      const kodeLower = r.kode.toLowerCase();
      for (let sIdx = 0; sIdx < r.ssh.length; sIdx++) {
        const u = r.ssh[sIdx];
        allSshFlat.push({
          rekIdx: rIdx,
          sshIdx: sIdx,
          kode: r.kode,
          uraian: u.uraian,
          satuan: u.satuan,
          harga: u.harga,
          fromCsv: Boolean(u.fromCsv),
          searchText: (kodeLower + ' ' + String(u.uraian || '').toLowerCase() + ' ' + String(u.satuan || '').toLowerCase())
        });
      }
    }
    allSshFlat.sort((a, b) => (b.fromCsv ? 1 : 0) - (a.fromCsv ? 1 : 0));

    __erkasCatalogCache = {
      kegiatanMap,
      csvKegSet,
      csvProgSet,
      rekList,
      allKegFlat,
      allSshFlat,
      csvKegCount,
      csvRekCount,
      csvSshCount,
      totalKegCount: allKegFlat.length,
      totalSshCount: allSshFlat.length
    };
    __erkasCatalogSig = sig;
    return __erkasCatalogCache;
  }

  function openErkasAddActivityModal(modeTitle) {
    let modal = document.getElementById('simas-erkas-add-modal');
    if (modal) modal.remove(); // Bangun ulang agar selalu membaca hasil impor CSV Referensi terbaru!
    __erkasCatalogCache = null;
    __erkasCatalogSig = '';
    const catalog = getMergedErkasCatalog();
    const hasCsvAny = catalog.csvSshCount > 0 || catalog.csvKegCount > 0 || catalog.csvRekCount > 0;
    modal = document.createElement('div');
    modal.id = 'simas-erkas-add-modal';
    modal.style.cssText =
      'position:fixed;inset:0;z-index:10001;background:rgba(11,28,54,.55);backdrop-filter:blur(2px);display:grid;place-items:center;padding:14px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';

    const programKeys = Object.keys(catalog.kegiatanMap);
    const programOptions = programKeys
      .map((p) => {
        const isCsvP = catalog.csvProgSet && catalog.csvProgSet.has(p);
        return `<option value="${escapeHtml(p)}">${isCsvP ? '[CSV] ' : ''}${escapeHtml(p)}</option>`;
      })
      .join('');

    const formatRekOption = (r, idx) => {
      const badge = r.csvCount > 0 ? `[CSV: ${r.csvCount}] ` : (r.fromCsvRek ? '[CSV] ' : '');
      return `<option value="${idx}">${badge}${escapeHtml(r.kode)}</option>`;
    };

    const csvBannerHtml = hasCsvAny
      ? `<div style="padding:9px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
           <div style="font-size:11.5px;color:#065f46;line-height:1.4;">
             <strong>✓ Terkoneksi Referensi CSV:</strong>
             <strong>${catalog.csvKegCount.toLocaleString('id-ID')}</strong> Kegiatan &bull;
             <strong>${catalog.csvRekCount.toLocaleString('id-ID')}</strong> Rekening &bull;
             <strong>${catalog.csvSshCount.toLocaleString('id-ID')}</strong> Barang/SSH
           </div>
           <button type="button" id="simasOpenCsvImportBtn" style="border:1px solid #059669;background:#fff;color:#047857;border-radius:7px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;">Kelola CSV</button>
         </div>`
      : `<div style="padding:9px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
           <div style="font-size:11.5px;color:#1e40af;line-height:1.4;">
             Referensi standar BOSP aktif (${catalog.totalSshCount} SSH). Belum ada data CSV tambahan yang diimpor.
           </div>
           <button type="button" id="simasOpenCsvImportBtn" style="border:1px solid #2563eb;background:#fff;color:#1d4ed8;border-radius:7px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;">Impor CSV Referensi</button>
         </div>`;

    modal.innerHTML = `
      <div style="width:min(640px,100%);max-height:93vh;overflow-y:auto;background:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 24px 60px rgba(11,28,54,.32);border:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;">e-RKAS Sekolah &bull; Terhubung Data Referensi ARKAS &amp; Impor CSV</div>
            <h3 id="simasErkasModalHeading" style="margin:2px 0 0;font-size:16px;font-weight:800;color:#0f172a;">${escapeHtml(modeTitle || 'Tambah Kegiatan Kertas Kerja')}</h3>
          </div>
          <button type="button" id="simasErkasCloseBtn" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;">Tutup</button>
        </div>

        ${csvBannerHtml}

        <div style="padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:5px;flex-wrap:wrap;">
            <label for="simasSearchGlobalSsh" style="font-size:11.5px;font-weight:800;color:#0f172a;">🔍 Cari Cepat Barang/Jasa SSH Lintas Semua Rekening &amp; CSV</label>
            ${catalog.csvSshCount > 0 ? '<button type="button" id="simasToggleOnlyCsvSsh" style="border:1px solid #059669;background:#ecfdf5;color:#047857;border-radius:6px;padding:2px 8px;font-size:11px;font-weight:700;cursor:pointer;">Lihat Daftar SSH CSV</button>' : ''}
          </div>
          <input id="simasSearchGlobalSsh" type="text" placeholder="Ketik nama barang/jasa atau kode rekening dari CSV (otomatis mengisi Rekening, Uraian, Satuan &amp; Harga)..." style="width:100%;padding:7px 10px;border:1px solid #94a3b8;border-radius:8px;font-size:12px;background:#fff;" />
          <div id="simasGlobalSshResults" style="display:none;margin-top:6px;max-height:170px;overflow-y:auto;border:1px solid #cbd5e1;border-radius:8px;background:#fff;"></div>
        </div>

        <form id="simasErkasForm" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
          <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:10px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">1. Standar / Program (${programKeys.length} Program)</label>
              <select id="simasRefProgram" name="program" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;">
                ${programOptions}
              </select>
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Bulan Pelaksanaan</label>
              <select name="bulan" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;">
                <option>Januari</option><option>Februari</option><option>Maret</option><option>April</option>
                <option>Mei</option><option>Juni</option><option>Juli</option><option>Agustus</option>
                <option>September</option><option>Oktober</option><option>November</option><option>Desember</option>
              </select>
            </div>
          </div>

          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">2. Nama Kegiatan (${catalog.totalKegCount.toLocaleString('id-ID')} Referensi BOSP &amp; CSV)</label>
            <input id="simasFilterKegiatan" type="text" placeholder="Cari cepat kegiatan lintas semua program/CSV (opsional)..." style="width:100%;margin-bottom:5px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;" />
            <select id="simasRefKegiatan" name="kegiatan" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;"></select>
            <div id="simasKegHint" style="font-size:11px;color:#64748b;margin-top:3px;"></div>
          </div>

          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">3. Kode Rekening Belanja (${catalog.rekList.length.toLocaleString('id-ID')} Rekening Referensi)</label>
            <input id="simasFilterRek" type="text" placeholder="Filter kode atau nama rekening belanja..." style="width:100%;margin-bottom:5px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;" />
            <select id="simasRefRekening" name="rekeningIdx" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;">
              ${catalog.rekList.slice(0, 120).map((r, i) => formatRekOption(r, i)).join('')}
            </select>
          </div>

          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">4. Uraian Barang / Jasa (Dari Referensi SSH &amp; CSV — Satuan &amp; Harga Otomatis)</label>
            <input id="simasFilterUraian" type="text" placeholder="Filter uraian dalam rekening terpilih..." style="width:100%;margin-bottom:5px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;" />
            <select id="simasRefUraian" name="uraianIdx" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;"></select>
            <div id="simasUraianHint" style="font-size:11px;color:#64748b;margin-top:3px;"></div>
            <input id="simasRefUraianCustom" name="uraianCustom" placeholder="Ketik uraian barang/jasa khusus..." style="display:none;width:100%;margin-top:6px;padding:8px 10px;border:1px solid #93c5fd;border-radius:8px;background:#eff6ff;" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:10px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Jumlah</label>
              <input id="simasRefJumlah" name="jumlah" type="number" min="1" value="10" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Satuan (SSH)</label>
              <input id="simasRefSatuan" name="satuan" value="Rim" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;" />
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Harga Satuan SSH (Rp)</label>
              <input id="simasRefHarga" name="harga" type="number" min="0" step="any" value="55000" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" />
            </div>
          </div>

          <div style="padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;display:flex;align-items:center;justify-content:space-between;">
            <span style="font-weight:700;color:#1e40af;font-size:12px;">Estimasi Total Anggaran Baris Ini:</span>
            <strong id="simasRefTotalPreview" style="font-size:15px;color:#0b1c36;">Rp550.000</strong>
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
            <button type="button" id="simasErkasCancelBtn" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Batal</button>
            <button type="submit" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Simpan ke Kertas Kerja</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const selProg = modal.querySelector('#simasRefProgram');
    const selKeg = modal.querySelector('#simasRefKegiatan');
    const inpFilterKeg = modal.querySelector('#simasFilterKegiatan');
    const lblKegHint = modal.querySelector('#simasKegHint');
    const selRek = modal.querySelector('#simasRefRekening');
    const selUraian = modal.querySelector('#simasRefUraian');
    const inpCustom = modal.querySelector('#simasRefUraianCustom');
    const inpJumlah = modal.querySelector('#simasRefJumlah');
    const inpSatuan = modal.querySelector('#simasRefSatuan');
    const inpHarga = modal.querySelector('#simasRefHarga');
    const lblTotal = modal.querySelector('#simasRefTotalPreview');
    const inpFilterRek = modal.querySelector('#simasFilterRek');
    const inpFilterUraian = modal.querySelector('#simasFilterUraian');
    const lblUraianHint = modal.querySelector('#simasUraianHint');
    const inpGlobalSsh = modal.querySelector('#simasSearchGlobalSsh');
    const globalSshBox = modal.querySelector('#simasGlobalSshResults');
    const btnToggleCsvSsh = modal.querySelector('#simasToggleOnlyCsvSsh');
    const btnOpenCsvImport = modal.querySelector('#simasOpenCsvImportBtn');

    function updateTotalPreview() {
      const tot = (Number(inpJumlah.value) || 0) * (Number(inpHarga.value) || 0);
      lblTotal.textContent = formatRupiah(tot);
    }

    function ensureRekOptionSelected(rekIdx) {
      const idxStr = String(rekIdx);
      let opt = selRek.querySelector(`option[value="${idxStr}"]`);
      if (!opt && catalog.rekList[rekIdx]) {
        opt = document.createElement('option');
        opt.value = idxStr;
        const r = catalog.rekList[rekIdx];
        opt.textContent = (r.csvCount > 0 ? `[CSV: ${r.csvCount}] ` : '') + r.kode;
        selRek.insertBefore(opt, selRek.firstChild);
      }
      selRek.value = idxStr;
    }

    function populateKegiatan() {
      const q = ((inpFilterKeg && inpFilterKeg.value) || '').trim().toLowerCase();
      if (q) {
        const matched = [];
        for (let i = 0; i < catalog.allKegFlat.length; i++) {
          const item = catalog.allKegFlat[i];
          if (item.searchText.includes(q)) {
            matched.push(item);
            if (matched.length >= 120) break;
          }
        }
        selKeg.innerHTML = matched.length
          ? matched
              .map(
                (m) =>
                  `<option value="${escapeHtml(m.kegiatan)}" data-prog="${escapeHtml(m.program)}">${m.fromCsv ? '[CSV] ' : ''}${escapeHtml(m.kegiatan)} (${escapeHtml(m.program)})</option>`
              )
              .join('')
          : '<option value="">Kegiatan tidak ditemukan — coba kata kunci lain</option>';
        if (matched.length && selProg.value !== matched[0].program) {
          selProg.value = matched[0].program;
        }
        if (lblKegHint) {
          lblKegHint.textContent = matched.length
            ? `Ditemukan ${matched.length} kegiatan lintas semua program. Memilih kegiatan akan menyelaraskan Standar/Program secara otomatis.`
            : 'Tidak ada kegiatan yang cocok di seluruh referensi.';
        }
        return;
      }

      const prog = selProg.value;
      const list = catalog.kegiatanMap[prog] || [];
      const shown = list.slice(0, 150);
      selKeg.innerHTML = shown
        .map((k) => {
          const isCsv = catalog.csvKegSet && catalog.csvKegSet.has((prog + '|' + k).toLowerCase());
          return `<option value="${escapeHtml(k)}" data-prog="${escapeHtml(prog)}">${isCsv ? '[CSV] ' : ''}${escapeHtml(k)}</option>`;
        })
        .join('');
      if (lblKegHint) {
        lblKegHint.textContent =
          list.length > 150
            ? `Menampilkan 150 dari ${list.length.toLocaleString('id-ID')} kegiatan pada program ini. Ketik kata kunci di atas untuk cari cepat.`
            : `${list.length.toLocaleString('id-ID')} kegiatan tersedia pada program ini.`;
      }
    }

    if (inpFilterKeg) {
      let kegTmr = null;
      inpFilterKeg.addEventListener('input', () => {
        clearTimeout(kegTmr);
        kegTmr = setTimeout(populateKegiatan, 100);
      });
    }

    selKeg.addEventListener('change', () => {
      const opt = selKeg.options[selKeg.selectedIndex];
      const p = opt && opt.getAttribute('data-prog');
      if (p && selProg.value !== p) {
        selProg.value = p;
      }
    });

    if (inpFilterRek) {
      let rekTmr = null;
      inpFilterRek.addEventListener('input', () => {
        clearTimeout(rekTmr);
        rekTmr = setTimeout(() => {
          const q = inpFilterRek.value.trim().toLowerCase();
          const matches = [];
          for (let i = 0; i < catalog.rekList.length; i++) {
            if (!q || catalog.rekList[i].kode.toLowerCase().includes(q)) {
              matches.push(formatRekOption(catalog.rekList[i], i));
              if (matches.length >= 120) break;
            }
          }
          selRek.innerHTML = matches.join('') || '<option value="0">Rekening tidak ditemukan</option>';
          populateUraian();
        }, 100);
      });
    }

    function populateUraian(forceSshIdx) {
      const rek = catalog.rekList[Number(selRek.value) || 0] || catalog.rekList[0];
      const q = forceSshIdx != null ? '' : ((inpFilterUraian && inpFilterUraian.value) || '').trim().toLowerCase();
      const opts = [];
      let totalMatched = 0;
      let forcedIncluded = false;
      for (let idx = 0; idx < rek.ssh.length; idx++) {
        const u = rek.ssh[idx];
        if (!q || String(u.uraian || '').toLowerCase().includes(q)) {
          totalMatched++;
          if (opts.length < 120) {
            const tag = u.fromCsv ? '[CSV] ' : '';
            opts.push(`<option value="${idx}">${tag}${escapeHtml(u.uraian)} — ${formatRupiah(u.harga)} / ${escapeHtml(u.satuan)}</option>`);
            if (idx === forceSshIdx) forcedIncluded = true;
          }
        }
      }
      if (forceSshIdx != null && !forcedIncluded && rek.ssh[forceSshIdx]) {
        const u = rek.ssh[forceSshIdx];
        const tag = u.fromCsv ? '[CSV] ' : '';
        opts.unshift(`<option value="${forceSshIdx}">${tag}${escapeHtml(u.uraian)} — ${formatRupiah(u.harga)} / ${escapeHtml(u.satuan)}</option>`);
      }
      selUraian.innerHTML = opts.join('') + `<option value="__custom__">+ Lainnya (Input Uraian Khusus)</option>`;
      if (forceSshIdx != null) {
        selUraian.value = String(forceSshIdx);
      }
      if (lblUraianHint) {
        lblUraianHint.textContent = totalMatched > 120
          ? `Menampilkan 120 dari ${totalMatched.toLocaleString('id-ID')} item SSH. Ketik kata kunci di atas untuk pencarian instan.`
          : `${totalMatched.toLocaleString('id-ID')} item SSH tersedia pada rekening ini${rek.csvCount > 0 ? ` (${rek.csvCount} dari CSV)` : ''}.`;
      }
      applySelectedSsh();
    }

    function renderGlobalSshResults(onlyCsvMode) {
      const q = ((inpGlobalSsh && inpGlobalSsh.value) || '').trim().toLowerCase();
      if (!q && !onlyCsvMode) {
        globalSshBox.style.display = 'none';
        globalSshBox.innerHTML = '';
        return;
      }
      const matches = [];
      for (let i = 0; i < catalog.allSshFlat.length; i++) {
        const item = catalog.allSshFlat[i];
        if (onlyCsvMode && !item.fromCsv) continue;
        if (!q || item.searchText.includes(q)) {
          matches.push(item);
          if (matches.length >= 25) break;
        }
      }
      globalSshBox.style.display = 'block';
      if (!matches.length) {
        globalSshBox.innerHTML = '<div style="padding:10px;font-size:11.5px;color:#64748b;text-align:center;">Tidak ditemukan item SSH yang cocok. Cek kata kunci atau pastikan berkas CSV sudah diimpor.</div>';
        return;
      }
      globalSshBox.innerHTML = matches
        .map(
          (m) => `
          <button type="button" data-pick-rek="${m.rekIdx}" data-pick-ssh="${m.sshIdx}" style="width:100%;text-align:left;padding:7px 10px;border:none;border-bottom:1px solid #f1f5f9;background:#fff;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;">
            <div style="min-width:0;flex:1;">
              <div style="font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${m.fromCsv ? '<span style="display:inline-block;padding:1px 5px;border-radius:4px;background:#d1fae5;color:#047857;font-size:10px;font-weight:800;margin-right:4px;">CSV</span>' : ''}${escapeHtml(m.uraian)}
              </div>
              <div style="font-size:10.5px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.kode)}</div>
            </div>
            <div style="text-align:right;white-space:nowrap;font-weight:700;color:#1d4ed8;">
              ${formatRupiah(m.harga)}<span style="font-weight:500;color:#64748b;"> / ${escapeHtml(m.satuan)}</span>
            </div>
          </button>`
        )
        .join('');
    }

    if (inpGlobalSsh) {
      let gTmr = null;
      inpGlobalSsh.addEventListener('input', () => {
        clearTimeout(gTmr);
        gTmr = setTimeout(() => renderGlobalSshResults(false), 100);
      });
    }

    if (btnToggleCsvSsh) {
      btnToggleCsvSsh.addEventListener('click', () => {
        if (globalSshBox.style.display === 'block' && !inpGlobalSsh.value.trim()) {
          globalSshBox.style.display = 'none';
        } else {
          renderGlobalSshResults(true);
        }
      });
    }

    if (globalSshBox) {
      globalSshBox.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-pick-rek]');
        if (!btn) return;
        const rIdx = Number(btn.getAttribute('data-pick-rek')) || 0;
        const sIdx = Number(btn.getAttribute('data-pick-ssh')) || 0;
        if (inpFilterRek) inpFilterRek.value = '';
        if (inpFilterUraian) inpFilterUraian.value = '';
        ensureRekOptionSelected(rIdx);
        populateUraian(sIdx);
        globalSshBox.style.display = 'none';
        inpGlobalSsh.value = '';
        selRek.style.borderColor = '#16a34a';
        selUraian.style.borderColor = '#16a34a';
        setTimeout(() => {
          selRek.style.borderColor = '#cbd5e1';
          selUraian.style.borderColor = '#cbd5e1';
        }, 1200);
      });
    }

    if (btnOpenCsvImport) {
      btnOpenCsvImport.addEventListener('click', () => {
        try { sessionStorage.setItem('simas_erkas_open_tab', 'impor'); } catch { /* ignore */ }
        modal.remove();
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '10._pengaturan_erkas' });
      });
    }

    if (inpFilterUraian) {
      let fTmr = null;
      inpFilterUraian.addEventListener('input', () => {
        clearTimeout(fTmr);
        fTmr = setTimeout(() => populateUraian(), 100);
      });
    }

    function applySelectedSsh() {
      if (selUraian.value === '__custom__') {
        inpCustom.style.display = 'block';
        inpCustom.required = true;
        inpSatuan.style.background = '#fff';
        inpCustom.focus();
      } else {
        inpCustom.style.display = 'none';
        inpCustom.required = false;
        const rek = catalog.rekList[Number(selRek.value) || 0] || catalog.rekList[0];
        const ssh = rek.ssh[Number(selUraian.value) || 0] || rek.ssh[0];
        if (ssh) {
          inpSatuan.value = ssh.satuan;
          inpHarga.value = ssh.harga;
          inpSatuan.style.background = '#f8fafc';
        }
      }
      updateTotalPreview();
    }

    selProg.addEventListener('change', () => {
      if (inpFilterKeg) inpFilterKeg.value = '';
      populateKegiatan();
    });
    selRek.addEventListener('change', () => populateUraian());
    selUraian.addEventListener('change', applySelectedSsh);
    inpJumlah.addEventListener('input', updateTotalPreview);
    inpHarga.addEventListener('input', updateTotalPreview);

    populateKegiatan();
    populateUraian();

    const closeModal = () => { modal.remove(); };
    modal.querySelector('#simasErkasCloseBtn').addEventListener('click', closeModal);
    modal.querySelector('#simasErkasCancelBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (ev) => { if (ev.target === modal) closeModal(); });
    modal.querySelector('#simasErkasForm').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const rek = catalog.rekList[Number(fd.get('rekeningIdx')) || 0] || catalog.rekList[0];
      let uraianText = '';
      if (selUraian.value === '__custom__') {
        uraianText = String(inpCustom.value || '').trim();
      } else {
        const ssh = rek.ssh[Number(selUraian.value) || 0];
        uraianText = ssh ? ssh.uraian : '';
      }
      const item = {
        program: String(fd.get('program') || '03. Standar Proses'),
        bulan: String(fd.get('bulan') || 'Januari'),
        kegiatan: String(fd.get('kegiatan') || '').trim(),
        rekening: rek.kode,
        uraian: uraianText,
        jumlah: Number(fd.get('jumlah')) || 1,
        satuan: String(fd.get('satuan') || 'Paket').trim(),
        harga: Number(fd.get('harga')) || 0
      };
      appendErkasRowToDom(item);
      const saved = loadAddedErkasRows();
      saved.push(item);
      saveAddedErkasRows(saved);
      closeModal();
      showInlineToast('Kegiatan & SSH referensi berhasil disimpan ke Kertas Kerja!');
    });
  }

  // Simpan salinan terakhir state sinkronisasi dari Shell untuk kop cetak & tanda tangan
  let latestSyncedState = null;

  function getPrintSchoolInfo() {
    const s = (latestSyncedState && latestSyncedState.school) || {};
    const o = (latestSyncedState && latestSyncedState.officials) || {};
    const b = (latestSyncedState && latestSyncedState.budget) || {};
    return {
      kop1: s.kopBaris1 || 'PEMERINTAH KABUPATEN / KOTA',
      kop2: s.kopBaris2 || 'DINAS PENDIDIKAN',
      namaSekolah: (s.namaSekolah || 'NAMA SEKOLAH').toUpperCase(),
      alamat: s.alamat || '',
      npsn: s.npsn || '-',
      kepsek: o.kepalaSekolah || '................................',
      nipKepsek: o.nipKepsek || '-',
      bendahara: o.bendahara || '................................',
      nipBendahara: o.nipBendahara || '-',
      tahun: b.tahunAnggaran || '2026',
      logoDataUrl: s.logoDataUrl || (function () { try { return localStorage.getItem('simas_school_logo_fallback_v1') || ''; } catch { return ''; } })()
    };
  }

  function ensureOfficialPrintStyle() {
    if (document.getElementById('simas-official-print-css')) return;
    const st = document.createElement('style');
    st.id = 'simas-official-print-css';
    st.textContent = `
      @media print {
        body.simas-printing-sheet > *:not(#simas-print-overlay) { display: none !important; }
        body.simas-printing-sheet #simas-print-overlay {
          position: static !important;
          inset: auto !important;
          background: #fff !important;
          padding: 0 !important;
          display: block !important;
          overflow: visible !important;
        }
        body.simas-printing-sheet #simas-print-sheet {
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
          max-width: 100% !important;
          width: 100% !important;
          padding: 8mm !important;
        }
        body.simas-printing-sheet .simas-no-print { display: none !important; }
        aside, header, #simas-bridge-sync-pill, #simas-bridge-toast { display: none !important; }
        .pl-64 { padding-left: 0 !important; }
      }
    `;
    document.head.appendChild(st);
  }

  // Pratinjau Cetak Resmi (Kop Sekolah + Tabel Bersih Full-Width + Tanda Tangan Kepsek & Bendahara)
  function openOfficialPrintPreview(docTitle, customBodyHtml) {
    ensureOfficialPrintStyle();
    const info = getPrintSchoolInfo();
    const today = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });

    let contentHtml = customBodyHtml || '';
    if (!contentHtml) {
      const tbl = document.querySelector('main table') || document.querySelector('table');
      if (tbl) {
        const cloned = tbl.cloneNode(true);
        // Hapus kolom Aksi paling kanan agar dokumen cetak bersih
        const ths = cloned.querySelectorAll('thead th');
        const hasAksi = ths.length > 0 && normalize(ths[ths.length - 1].textContent).includes('aksi');
        if (hasAksi) {
          ths[ths.length - 1].remove();
          cloned.querySelectorAll('tbody tr').forEach((tr) => {
            if (tr.lastElementChild) tr.lastElementChild.remove();
          });
        }
        cloned.style.cssText = 'width:100%;border-collapse:collapse;font-size:11px;margin-top:12px;';
        cloned.querySelectorAll('th, td').forEach((c) => {
          c.style.border = '1px solid #94a3b8';
          c.style.padding = '6px 7px';
        });
        cloned.querySelectorAll('thead th').forEach((c) => {
          c.style.background = '#f1f5f9';
          c.style.fontWeight = '700';
        });
        contentHtml = cloned.outerHTML;
      } else {
        contentHtml = `<p style="font-size:12.5px;color:#334155;margin:16px 0;">Dokumen resmi <strong>${escapeHtml(docTitle)}</strong> — Tahun Anggaran ${escapeHtml(info.tahun)}, terverifikasi melalui e-RKAS Sekolah SIMAS Terpadu.</p>`;
      }
    }

    let overlay = document.getElementById('simas-print-overlay');
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.id = 'simas-print-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:10005;background:rgba(11,28,54,.65);overflow-y:auto;padding:20px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';
    overlay.innerHTML = `
      <div class="simas-no-print" style="max-width:960px;margin:0 auto 12px;display:flex;align-items:center;justify-content:space-between;background:#0b1c36;color:#fff;padding:10px 16px;border-radius:12px;">
        <div style="font-size:13px;font-weight:700;">Pratinjau Cetak Resmi — ${escapeHtml(docTitle)}</div>
        <div style="display:flex;gap:8px;">
          <button type="button" id="simasPrintNowBtn" style="background:#2563eb;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">🖨 Cetak / Simpan PDF</button>
          <button type="button" id="simasPrintCloseBtn" style="background:#fff;color:#0f172a;border:none;border-radius:8px;padding:7px 12px;font-size:12.5px;font-weight:700;cursor:pointer;">Tutup</button>
        </div>
      </div>
      <div id="simas-print-sheet" style="max-width:960px;margin:0 auto;background:#fff;color:#0f172a;padding:28px 32px;border-radius:10px;box-shadow:0 20px 50px rgba(0,0,0,.3);">
        <div style="display:flex;align-items:center;gap:16px;border-bottom:3px double #0f172a;padding-bottom:10px;font-family:Arial,Helvetica,sans-serif;line-height:1.25;color:#000000;">
          ${info.logoDataUrl ? `<img src="${info.logoDataUrl}" alt="Logo" style="width:64px;height:64px;object-fit:contain;flex-shrink:0;" />` : ''}
          <div style="flex:1;text-align:center;">
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:14pt;font-weight:400;text-transform:uppercase;">${escapeHtml(info.kop1)}</div>
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:14pt;font-weight:400;text-transform:uppercase;">${escapeHtml(info.kop2)}</div>
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:16pt;font-weight:700;text-transform:uppercase;margin:1px 0;">${escapeHtml(info.namaSekolah)}</div>
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:9pt;font-weight:400;color:#0f172a;margin-top:2px;">${escapeHtml(info.alamat)} • NPSN: ${escapeHtml(info.npsn)}</div>
          </div>
          ${info.logoDataUrl ? '<div style="width:64px;flex-shrink:0;"></div>' : ''}
        </div>
        <div style="text-align:center;margin:14px 0 8px;">
          <div style="font-size:15px;font-weight:800;text-transform:uppercase;">${escapeHtml(docTitle)}</div>
          <div style="font-size:12px;color:#475569;">Tahun Anggaran ${escapeHtml(info.tahun)} • Dicetak tanggal ${escapeHtml(today)}</div>
        </div>
        ${contentHtml}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:34px;font-size:12px;page-break-inside:avoid;">
          <div style="text-align:center;">
            <div>Mengetahui,</div>
            <div style="font-weight:700;">Kepala Sekolah</div>
            <div style="height:56px;"></div>
            <div style="font-weight:700;text-decoration:underline;">${escapeHtml(info.kepsek)}</div>
            <div>NIP. ${escapeHtml(info.nipKepsek)}</div>
          </div>
          <div style="text-align:center;">
            <div>Tambusai Utara, ${escapeHtml(today)}</div>
            <div style="font-weight:700;">Bendahara BOSP</div>
            <div style="height:56px;"></div>
            <div style="font-weight:700;text-decoration:underline;">${escapeHtml(info.bendahara)}</div>
            <div>NIP. ${escapeHtml(info.nipBendahara)}</div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const closePrint = () => {
      document.body.classList.remove('simas-printing-sheet');
      overlay.remove();
    };
    overlay.querySelector('#simasPrintCloseBtn').addEventListener('click', closePrint);
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay) closePrint(); });
    overlay.querySelector('#simasPrintNowBtn').addEventListener('click', () => {
      document.body.classList.add('simas-printing-sheet');
      window.print();
      setTimeout(() => document.body.classList.remove('simas-printing-sheet'), 500);
    });
  }

  // =========================================================================
  // MODAL INTERAKTIF BKU: LAPOR PAJAK (NTPN), DETAIL TRANSAKSI, TARIK/SETOR & TUTUP BKU
  // =========================================================================
  const BKU_TAX_STORE_KEY = 'simas_bku_tax_ntpn_v1';

  function loadBkuTaxMap() {
    try { return JSON.parse(sessionStorage.getItem(BKU_TAX_STORE_KEY) || '{}'); } catch { return {}; }
  }
  function saveBkuTaxMap(m) {
    try { sessionStorage.setItem(BKU_TAX_STORE_KEY, JSON.stringify(m)); } catch { /* ignore */ }
  }

  function applySavedBkuTaxes() {
    if (currentModuleId !== 'e-rkas' || currentScreenId !== '6._lembar_bku_bulanan') return;
    const map = loadBkuTaxMap();
    document.querySelectorAll('table tbody tr').forEach((tr) => {
      const cells = tr.querySelectorAll('td');
      if (cells.length < 8) return;
      const bukti = cells[0].textContent.trim();
      const rec = map[bukti];
      if (!rec) return;
      const taxCell = cells[7];
      const nominal = taxCell.textContent.replace(/[⚠✓]/g, '').split('(')[0].trim();
      taxCell.classList.remove('text-danger');
      taxCell.style.color = '#15803d';
      taxCell.innerHTML = `<span title="Sudah dilaporkan • ${escapeHtml(rec.jenis)} • NTPN: ${escapeHtml(rec.ntpn)} (${escapeHtml(rec.tgl)})">✓ ${escapeHtml(nominal)}</span>`;
    });
  }

  function getBkuRowsInfo() {
    const rows = [];
    document.querySelectorAll('table tbody tr').forEach((tr, idx) => {
      const c = tr.querySelectorAll('td');
      if (c.length < 8) return;
      const pajakText = c[7].textContent.trim();
      rows.push({
        idx,
        tr,
        bukti: c[0].textContent.trim(),
        tanggal: c[1].textContent.trim(),
        kegiatan: c[2].textContent.trim(),
        rekening: c[3].textContent.trim(),
        jenis: c[4].textContent.trim(),
        anggaran: c[5].textContent.trim(),
        dibelanjakan: c[6].textContent.trim(),
        pajak: pajakText,
        pajakTitle: (c[7].querySelector('span') && c[7].querySelector('span').getAttribute('title')) || c[7].getAttribute('title') || '',
        unpaidTax: pajakText.includes('⚠')
      });
    });
    return rows;
  }

  function openBkuLaporPajakModal(preselectBukti) {
    const unpaid = getBkuRowsInfo().filter((r) => r.unpaidTax);
    let modal = document.getElementById('simas-bku-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'simas-bku-modal';
    modal.style.cssText =
      'position:fixed;inset:0;z-index:10002;background:rgba(11,28,54,.55);backdrop-filter:blur(2px);display:grid;place-items:center;padding:16px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';

    if (unpaid.length === 0) {
      modal.innerHTML = `
        <div style="width:min(460px,100%);background:#fff;border-radius:16px;padding:22px;box-shadow:0 24px 60px rgba(11,28,54,.3);">
          <h3 style="margin:0 0 8px;font-size:16px;font-weight:800;color:#15803d;">✓ Seluruh Pajak BKU Sudah Dilaporkan</h3>
          <p style="margin:0 0 16px;font-size:13px;color:#475569;">Tidak ada transaksi dengan pajak wajib lapor yang belum memiliki NTPN pada Lembar BKU bulan ini.</p>
          <div style="text-align:right;"><button type="button" id="simasBkuModalClose" style="background:#1d4ed8;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Tutup</button></div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector('#simasBkuModalClose').addEventListener('click', () => modal.remove());
      modal.addEventListener('click', (ev) => { if (ev.target === modal) modal.remove(); });
      return;
    }

    const opts = unpaid
      .map(
        (r) =>
          `<option value="${escapeHtml(r.bukti)}" ${r.bukti === preselectBukti ? 'selected' : ''}>${escapeHtml(r.bukti)} — ${escapeHtml(r.kegiatan)} (${escapeHtml(r.pajak)})</option>`
      )
      .join('');
    const todayIso = new Date().toISOString().slice(0, 10);

    modal.innerHTML = `
      <div style="width:min(540px,100%);background:#fff;border-radius:16px;padding:20px 22px;box-shadow:0 24px 60px rgba(11,28,54,.3);border:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#dc2626;text-transform:uppercase;">Penatausahaan Pajak BOSP • ${unpaid.length} Belum Lapor</div>
            <h3 style="margin:2px 0 0;font-size:16px;font-weight:800;color:#0f172a;">Lapor Pajak &amp; Input NTPN</h3>
          </div>
          <button type="button" id="simasBkuModalClose" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;">Tutup</button>
        </div>
        <form id="simasTaxForm" style="display:flex;flex-direction:column;gap:11px;font-size:12.5px;">
          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Pilih Transaksi BKU Belum Lapor Pajak</label>
            <select name="bukti" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;">${opts}</select>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Jenis Pajak</label>
              <select name="jenis" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;">
                <option>PPN 11%</option>
                <option>PPh Pasal 21</option>
                <option>PPh Pasal 22</option>
                <option>PPh Pasal 23</option>
                <option>Pajak Daerah / Restoran</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Tanggal Setor Pajak</label>
              <input name="tgl" type="date" value="${todayIso}" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" />
            </div>
          </div>
          <div>
            <label style="display:block;font-weight:700;margin-bottom:4px;color:#334155;">Nomor NTPN (16 Karakter Bukti Penerimaan Negara)</label>
            <input name="ntpn" required minlength="8" placeholder="Contoh: 8F9A21C045B17E90" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-family:monospace;text-transform:uppercase;" />
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
            <button type="button" id="simasBkuModalCancel" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Batal</button>
            <button type="submit" style="border:none;background:#16a34a;color:#fff;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Simpan NTPN &amp; Tandai Lapor</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    const closeM = () => modal.remove();
    modal.querySelector('#simasBkuModalClose').addEventListener('click', closeM);
    modal.querySelector('#simasBkuModalCancel').addEventListener('click', closeM);
    modal.addEventListener('click', (ev) => { if (ev.target === modal) closeM(); });
    modal.querySelector('#simasTaxForm').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const bukti = String(fd.get('bukti') || '');
      const map = loadBkuTaxMap();
      map[bukti] = {
        jenis: String(fd.get('jenis') || 'PPN 11%'),
        tgl: String(fd.get('tgl') || todayIso),
        ntpn: String(fd.get('ntpn') || '').trim().toUpperCase()
      };
      saveBkuTaxMap(map);
      applySavedBkuTaxes();
      closeM();
      showInlineToast(`Pajak ${bukti} berhasil dilaporkan (NTPN: ${map[bukti].ntpn})!`);
    });
  }

  function openBkuDetailModal(tr) {
    const row = getBkuRowsInfo().find((r) => r.tr === tr);
    if (!row) return;
    let modal = document.getElementById('simas-bku-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'simas-bku-modal';
    modal.style.cssText =
      'position:fixed;inset:0;z-index:10002;background:rgba(11,28,54,.55);backdrop-filter:blur(2px);display:grid;place-items:center;padding:16px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';
    modal.innerHTML = `
      <div style="width:min(540px,100%);background:#fff;border-radius:16px;padding:20px 22px;box-shadow:0 24px 60px rgba(11,28,54,.3);border:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;">Detail Transaksi BKU</div>
            <h3 style="margin:2px 0 0;font-size:16px;font-weight:800;color:#0f172a;">${escapeHtml(row.bukti)} — ${escapeHtml(row.tanggal)}</h3>
          </div>
          <button type="button" id="simasBkuModalClose" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;">Tutup</button>
        </div>
        <div style="display:grid;gap:8px;font-size:12.5px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;">
          <div><strong style="color:#64748b;display:block;font-size:11px;">KEGIATAN / URAIAN</strong>${escapeHtml(row.kegiatan)}</div>
          <div><strong style="color:#64748b;display:block;font-size:11px;">KODE REKENING</strong>${escapeHtml(row.rekening)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:4px;">
            <div><strong style="color:#64748b;display:block;font-size:11px;">JENIS BAYAR</strong>${escapeHtml(row.jenis)}</div>
            <div><strong style="color:#64748b;display:block;font-size:11px;">ANGGARAN</strong>${escapeHtml(row.anggaran)}</div>
            <div><strong style="color:#64748b;display:block;font-size:11px;">DIBELANJAKAN</strong><strong>${escapeHtml(row.dibelanjakan)}</strong></div>
          </div>
          <div style="margin-top:4px;padding-top:8px;border-top:1px solid #e2e8f0;">
            <strong style="color:#64748b;display:block;font-size:11px;">STATUS PAJAK WAJIB LAPOR</strong>
            <span style="font-weight:700;color:${row.unpaidTax ? '#dc2626' : '#15803d'};">${escapeHtml(row.pajak)}</span>
            ${row.pajakTitle ? `<div style="font-size:11.5px;color:#475569;margin-top:2px;">${escapeHtml(row.pajakTitle)}</div>` : ''}
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap;">
          ${row.unpaidTax ? '<button type="button" id="simasDetailLaporPajak" style="border:none;background:#dc2626;color:#fff;border-radius:8px;padding:8px 13px;font-weight:700;font-size:12px;cursor:pointer;">Lapor Pajak / Input NTPN</button>' : ''}
          <button type="button" id="simasDetailPrintBpu" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 13px;font-weight:700;font-size:12px;cursor:pointer;">🖨 Cetak Bukti BPU</button>
          <button type="button" id="simasBkuModalCancel" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:8px 13px;font-weight:700;font-size:12px;cursor:pointer;">Tutup</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const closeM = () => modal.remove();
    modal.querySelector('#simasBkuModalClose').addEventListener('click', closeM);
    modal.querySelector('#simasBkuModalCancel').addEventListener('click', closeM);
    modal.addEventListener('click', (ev) => { if (ev.target === modal) closeM(); });
    const btnTax = modal.querySelector('#simasDetailLaporPajak');
    if (btnTax) {
      btnTax.addEventListener('click', () => {
        closeM();
        openBkuLaporPajakModal(row.bukti);
      });
    }
    modal.querySelector('#simasDetailPrintBpu').addEventListener('click', () => {
      closeM();
      const bpuHtml = `
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;">
          <tr><td style="border:1px solid #94a3b8;padding:8px;width:30%;background:#f8fafc;font-weight:700;">Nomor Bukti (BPU)</td><td style="border:1px solid #94a3b8;padding:8px;font-weight:700;">${escapeHtml(row.bukti)}</td></tr>
          <tr><td style="border:1px solid #94a3b8;padding:8px;background:#f8fafc;font-weight:700;">Tanggal Transaksi</td><td style="border:1px solid #94a3b8;padding:8px;">${escapeHtml(row.tanggal)}</td></tr>
          <tr><td style="border:1px solid #94a3b8;padding:8px;background:#f8fafc;font-weight:700;">Kegiatan / Uraian</td><td style="border:1px solid #94a3b8;padding:8px;">${escapeHtml(row.kegiatan)}</td></tr>
          <tr><td style="border:1px solid #94a3b8;padding:8px;background:#f8fafc;font-weight:700;">Kode Rekening Belanja</td><td style="border:1px solid #94a3b8;padding:8px;">${escapeHtml(row.rekening)}</td></tr>
          <tr><td style="border:1px solid #94a3b8;padding:8px;background:#f8fafc;font-weight:700;">Metode Pembayaran</td><td style="border:1px solid #94a3b8;padding:8px;">${escapeHtml(row.jenis)}</td></tr>
          <tr><td style="border:1px solid #94a3b8;padding:8px;background:#f8fafc;font-weight:700;">Jumlah Dibelanjakan</td><td style="border:1px solid #94a3b8;padding:8px;font-size:14px;font-weight:800;">${escapeHtml(row.dibelanjakan)}</td></tr>
          <tr><td style="border:1px solid #94a3b8;padding:8px;background:#f8fafc;font-weight:700;">Pajak &amp; Status NTPN</td><td style="border:1px solid #94a3b8;padding:8px;">${escapeHtml(row.pajak)} ${row.pajakTitle ? '(' + escapeHtml(row.pajakTitle) + ')' : ''}</td></tr>
        </table>`;
      openOfficialPrintPreview('Bukti Pengeluaran Uang (BPU) — ' + row.bukti, bpuHtml);
    });
  }

  function openBkuTutupModal() {
    const unpaid = getBkuRowsInfo().filter((r) => r.unpaidTax);
    let modal = document.getElementById('simas-bku-modal');
    if (modal) modal.remove();
    modal = document.createElement('div');
    modal.id = 'simas-bku-modal';
    modal.style.cssText =
      'position:fixed;inset:0;z-index:10002;background:rgba(11,28,54,.55);backdrop-filter:blur(2px);display:grid;place-items:center;padding:16px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';
    modal.innerHTML = `
      <div style="width:min(480px,100%);background:#fff;border-radius:16px;padding:22px;box-shadow:0 24px 60px rgba(11,28,54,.3);">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:800;color:${unpaid.length ? '#b45309' : '#0f172a'};">${unpaid.length ? '⚠ Belum Dapat Menutup BKU' : 'Konfirmasi Tutup BKU Bulanan'}</h3>
        <p style="margin:0 0 14px;font-size:13px;color:#475569;line-height:1.5;">
          ${
            unpaid.length
              ? `Masih terdapat <strong>${unpaid.length} transaksi</strong> dengan pajak wajib lapor yang belum memiliki NTPN (${unpaid.map((u) => u.bukti).join(', ')}). Sesuai aturan BOSP/ARKAS, laporkan seluruh pajak terlebih dahulu sebelum menutup BKU.`
              : 'Seluruh pajak pada bulan berjalan telah memiliki NTPN. Apakah Anda yakin menutup BKU bulan ini dan menerbitkan arsip PDF?'
          }
        </p>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="simasBkuModalClose" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Batal</button>
          ${
            unpaid.length
              ? '<button type="button" id="simasGoLaporPajak" style="border:none;background:#dc2626;color:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Buka Lapor Pajak</button>'
              : '<button type="button" id="simasConfirmTutupBku" style="border:none;background:#16a34a;color:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">✓ Tutup BKU Sekarang</button>'
          }
        </div>
      </div>`;
    document.body.appendChild(modal);
    const closeM = () => modal.remove();
    modal.querySelector('#simasBkuModalClose').addEventListener('click', closeM);
    modal.addEventListener('click', (ev) => { if (ev.target === modal) closeM(); });
    const goTax = modal.querySelector('#simasGoLaporPajak');
    if (goTax) goTax.addEventListener('click', () => { closeM(); openBkuLaporPajakModal(); });
    const okClose = modal.querySelector('#simasConfirmTutupBku');
    if (okClose) {
      okClose.addEventListener('click', () => {
        closeM();
        showInlineToast('BKU Bulanan berhasil ditutup & siap dicetak!');
      });
    }
  }

  // Handler aksi khusus e-RKAS agar tidak ada tombol yang terasa mati
  function handleErkasInteractiveAction(target, txt) {
    if (currentModuleId !== 'e-rkas') return false;

    // Tombol Cetak / Unduh PDF -> Pratinjau Cetak Resmi (Kop + Tabel Bersih + Tanda Tangan)
    if (txt === 'cetak' || txt === 'cetak draf' || txt === 'cetak draft' || txt === 'cetak rkas' || txt === 'cetak bku' || txt === 'unduh pdf') {
      const h1 = document.querySelector('main h1') || document.querySelector('h1');
      const docTitle =
        currentScreenId === '9._arsip_dokumen'
          ? (document.getElementById('modal-doc-name') && document.getElementById('modal-doc-name').textContent.trim()) ||
            (target.closest('article, .rounded-xl') && target.closest('article, .rounded-xl').querySelector('h3') && target.closest('article, .rounded-xl').querySelector('h3').textContent.trim()) ||
            'Arsip Dokumen e-RKAS'
          : (h1 && h1.textContent.trim()) || 'Dokumen e-RKAS Sekolah';
      openOfficialPrintPreview(docTitle);
      return true;
    }

    // + Tambah Kegiatan / Tambah Uraian
    if (txt.includes('tambah kegiatan') || txt.includes('tambah uraian')) {
      openErkasAddActivityModal(txt.includes('uraian') ? 'Tambah Uraian Pergeseran RKAS' : 'Tambah Kegiatan Kertas Kerja');
      return true;
    }

    // Perbarui Data Referensi (baca ulang langsung dari localStorage hasil impor CSV + bawaan)
    if (txt.includes('perbarui data referensi')) {
      __erkasCatalogCache = null;
      __erkasCatalogSig = '';
      const cat = getMergedErkasCatalog();
      const progCount = Object.keys(cat.kegiatanMap).length;
      showInlineToast(
        `Referensi diperbarui: ${progCount} Program, ${cat.totalKegCount.toLocaleString('id-ID')} Kegiatan (${cat.csvKegCount} CSV), ${cat.rekList.length.toLocaleString('id-ID')} Rekening, ${cat.totalSshCount.toLocaleString('id-ID')} SSH (${cat.csvSshCount} CSV).`
      );
      return true;
    }

    // Hapus Kertas Kerja (ikon tempat sampah di Penganggaran Home)
    if (txt === 'hapus kertas kerja') {
      showInlineToast('Draf Kertas Kerja siap dihapus (dilindungi mode pratinjau aman).', true);
      return true;
    }

    // Tombol aksi baris (…) di Kertas Kerja
    if (txt === '…' || txt.startsWith('aksi baris')) {
      postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '4._editor_pergeseran_perubahan' });
      return true;
    }

    // Editor Pergeseran
    if (txt === 'geser anggaran') {
      showInlineToast('Pergeseran anggaran berhasil dicatat ke draf perubahan RKAS.');
      return true;
    }

    // Penatausahaan & Lembar BKU
    if (currentScreenId === '5._penatausahaan_bku') {
      if (txt === 'buka bku') {
        if (target.disabled) return true;
        const card = target.closest('article');
        const month = (card && card.querySelector('h3') && card.querySelector('h3').textContent.trim()) || 'Juni';
        const badgeEl = card && card.querySelector('.font-badge');
        let statusText = 'BKU Aktif';
        if (badgeEl) {
          const clone = badgeEl.cloneNode(true);
          clone.querySelectorAll('.material-symbols-outlined').forEach((n) => n.remove());
          statusText = clone.textContent.replace(/\s+/g, ' ').trim() || 'BKU Aktif';
        }
        const saldoEl = card && card.querySelector('.tabular-nums');
        const saldoText = (saldoEl && saldoEl.textContent.trim()) || '';
        try {
          sessionStorage.setItem('simas_bku_active_month_v1', JSON.stringify({ month, status: statusText, saldo: saldoText }));
        } catch {}
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '6._lembar_bku_bulanan' });
        return true;
      }
      if (txt === 'konfirmasi penerimaan dana') {
        const regPagu = (latestSyncedState && latestSyncedState.budget && Number(latestSyncedState.budget.paguReguler)) || 245000000;
        const half = Math.round(regPagu / 2);
        let modal = document.getElementById('simas-bku-modal');
        if (modal) modal.remove();
        modal = document.createElement('div');
        modal.id = 'simas-bku-modal';
        modal.style.cssText = 'position:fixed;inset:0;z-index:10002;background:rgba(11,28,54,.55);backdrop-filter:blur(2px);display:grid;place-items:center;padding:16px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';
        modal.innerHTML = `
          <div style="width:min(480px,100%);background:#fff;border-radius:16px;padding:22px;box-shadow:0 24px 60px rgba(11,28,54,.3);">
            <h3 style="margin:0 0 6px;font-size:16px;font-weight:800;color:#0f172a;">Konfirmasi Penerimaan Dana BOSP</h3>
            <p style="margin:0 0 14px;font-size:12.5px;color:#475569;">Catat dana masuk dari RKUD ke Rekening Bank Sekolah (50% per tahap dari Pagu BOSP Reguler).</p>
            <form id="simasTerimaDanaForm" style="display:grid;gap:10px;font-size:12.5px;">
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Tahap Penyaluran</label><select name="tahap" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;"><option>Tahap 1 (50%)</option><option>Tahap 2 (50%)</option></select></div>
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Nominal Dana Diterima (Rp)</label><input name="nominal" type="number" value="${half}" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Tanggal Masuk Rekening</label><input name="tgl" type="date" value="${new Date().toISOString().slice(0, 10)}" required style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
              <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
                <button type="button" id="simasBkuModalClose" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Batal</button>
                <button type="submit" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Konfirmasi &amp; Catat</button>
              </div>
            </form>
          </div>`;
        document.body.appendChild(modal);
        const closeM = () => modal.remove();
        modal.querySelector('#simasBkuModalClose').addEventListener('click', closeM);
        modal.addEventListener('click', (ev) => { if (ev.target === modal) closeM(); });
        modal.querySelector('#simasTerimaDanaForm').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.target);
          closeM();
          showInlineToast(`Penerimaan Dana BOSP ${fd.get('tahap')} sebesar ${formatRupiah(Number(fd.get('nominal')) || 0)} berhasil dikonfirmasi!`);
        });
        return true;
      }
    }
    if (txt === 'konfirmasi penerimaan dana') {
      showInlineToast('Penerimaan Dana BOSP Tahap aktif telah dikonfirmasi ke Buku Kas Umum.');
      return true;
    }
    if (currentScreenId === '6._lembar_bku_bulanan') {
      if (txt.includes('tambah pembelanjaan')) {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '7._wizard_tambah_pembelanjaan' });
        return true;
      }
      if (txt === 'lapor pajak') {
        openBkuLaporPajakModal();
        return true;
      }
      if (txt === 'detail') {
        openBkuDetailModal(target.closest('tr'));
        return true;
      }
      if (txt === 'tutup bku') {
        openBkuTutupModal();
        return true;
      }
      if (txt === 'tarik tunai' || txt === 'setor tunai') {
        const nom = prompt(`Masukkan nominal ${target.textContent.trim()} (Rp):`, '2500000');
        if (nom && !isNaN(Number(nom.replace(/\D/g, '')))) {
          const val = Number(nom.replace(/\D/g, ''));
          const tbody = document.querySelector('table tbody');
          if (tbody && val > 0) {
            const tr = document.createElement('tr');
            tr.className = 'bg-cash-row hover:bg-info-bg/60 transition-colors duration-150';
            const isTarik = txt === 'tarik tunai';
            const kode = (isTarik ? 'TT-' : 'ST-') + String(Date.now()).slice(-4);
            const tgl = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
            tr.innerHTML = `
              <td class="py-2.5 px-3 font-medium text-text whitespace-nowrap">${kode}</td>
              <td class="py-2.5 px-3 text-on-surface-variant whitespace-nowrap">${tgl}</td>
              <td class="py-2.5 px-3 font-medium text-info">${isTarik ? 'Tarik Tunai dari Rekening Bank Sekolah' : 'Setor Tunai ke Rekening Bank Sekolah'}</td>
              <td class="py-2.5 px-3 text-on-surface-variant">-</td>
              <td class="py-2.5 px-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded-full bg-info-bg text-info font-badge text-badge">${isTarik ? 'Tarik Tunai' : 'Setor Tunai'}</span></td>
              <td class="py-2.5 px-3 text-right tabular-nums text-on-surface-variant whitespace-nowrap">-</td>
              <td class="py-2.5 px-3 text-right tabular-nums font-medium text-text whitespace-nowrap">${formatRupiah(val)}</td>
              <td class="py-2.5 px-3 text-right tabular-nums text-text whitespace-nowrap">-</td>
              <td class="py-2.5 px-3 text-center whitespace-nowrap"><button class="text-primary-container hover:underline font-medium" type="button">Detail</button></td>`;
            tbody.insertBefore(tr, tbody.firstChild);
            showInlineToast(`${isTarik ? 'Tarik Tunai' : 'Setor Tunai'} ${formatRupiah(val)} (${kode}) ditambahkan ke BKU!`);
          }
        }
        return true;
      }
    }

    // Wizard Tambah Pembelanjaan -> Batal / Lanjut
    if (currentScreenId === '7._wizard_tambah_pembelanjaan') {
      if (txt === 'batal') {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '6._lembar_bku_bulanan' });
        return true;
      }
      if (txt.includes('lanjut ke rincian')) {
        showInlineToast('Data pembelanjaan tersimpan. Membuka Lembar BKU Bulanan...');
        setTimeout(() => postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '6._lembar_bku_bulanan' }), 650);
        return true;
      }
    }

    // Pengesahan Verifikator
    if (currentScreenId === '8._pengesahan_verifikator') {
      if (txt === 'sahkan') {
        showInlineToast('Dokumen RKAS telah DISAHKAN oleh Verifikator.');
        return true;
      }
      if (txt.includes('kembalikan') || txt.includes('tolak')) {
        showInlineToast('Dokumen RKAS dikembalikan untuk revisi sekolah.', true);
        return true;
      }
    }

    return false;
  }

  // =========================================================================
  // HANDLER INTERAKTIF LENGKAP UNTUK SEMUA 8 LAYAR MODUL KKG & KKKS
  // =========================================================================
  function openKkgSimpleModal(title, subtitle, bodyHtml, onMount) {
    let m = document.getElementById('simas-kkg-modal');
    if (m) m.remove();
    m = document.createElement('div');
    m.id = 'simas-kkg-modal';
    m.style.cssText =
      'position:fixed;inset:0;z-index:10002;background:rgba(11,28,54,.55);backdrop-filter:blur(2px);display:grid;place-items:center;padding:16px;font-family:"Plus Jakarta Sans",Inter,sans-serif;';
    m.innerHTML = `
      <div style="width:min(520px,100%);max-height:90vh;overflow-y:auto;background:#fff;border-radius:16px;padding:20px 22px;box-shadow:0 24px 60px rgba(11,28,54,.3);border:1px solid #e2e8f0;color:#0f172a;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;">${escapeHtml(subtitle || 'Manajemen KKG & KKKS')}</div>
            <h3 style="margin:2px 0 0;font-size:16px;font-weight:800;">${escapeHtml(title)}</h3>
          </div>
          <button type="button" id="simasKkgClose" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;">Tutup</button>
        </div>
        <div>${bodyHtml}</div>
      </div>`;
    document.body.appendChild(m);
    const closeM = () => m.remove();
    m.querySelector('#simasKkgClose').addEventListener('click', closeM);
    m.addEventListener('click', (ev) => { if (ev.target === m) closeM(); });
    if (typeof onMount === 'function') onMount(m, closeM);
  }

  function handleKkgInteractiveAction(target, txt) {
    if (currentModuleId !== 'kkg-kkks') return false;

    // 1. Header Notifikasi & Pesan (semua 8 layar)
    if (txt === 'notifikasi') {
      openKkgSimpleModal('Notifikasi Gugus KKG & KKKS', 'Pemberitahuan Terbaru', `
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;">
          <div style="padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;"><strong>Pengingat H-1:</strong> Rapat Koordinasi KKG Kelas IV besok pukul 09.00 WIB.</div>
          <div style="padding:10px 12px;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;"><strong>Materi Baru:</strong> Modul Ajar Kurikulum Merdeka &amp; Bedah Soal ANBK telah diunggah.</div>
          <div style="padding:10px 12px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;"><strong>Laporan Bulanan:</strong> Rekap kehadiran gugus siap diunduh di menu Laporan.</div>
        </div>`);
      return true;
    }
    if (txt === 'pesan') {
      openKkgSimpleModal('Pesan Pengurus Gugus', 'Komunikasi KKG & KKKS', `
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;">
          <div style="padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;"><strong>Ketua KKKS:</strong> Mohon tiap sekolah memperbarui daftar guru peserta KKG sebelum akhir pekan.</div>
          <div style="padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;"><strong>Sekretaris KKG:</strong> Dokumentasi kegiatan bulan ini sudah dapat diunggah di menu Dokumentasi.</div>
        </div>`);
      return true;
    }

    // 2. KALENDER KKG/KKKS
    if (currentScreenId === 'kalender_kkg_kkks') {
      if (txt.includes('tambah jadwal')) {
        openKkgSimpleModal('Tambah Jadwal Kegiatan Gugus', 'Kalender KKG & KKKS', `
          <form id="kkgAddEventForm" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Nama Kegiatan</label><input name="title" required placeholder="Contoh: Workshop Penyusunan Modul Ajar" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Forum</label><select name="forum" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;"><option>KKG</option><option>KKKS</option></select></div>
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Tanggal</label><input name="tgl" type="date" required value="${new Date().toISOString().slice(0, 10)}" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            </div>
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Materi / Agenda</label><input name="materi" required placeholder="Penyusunan asesmen & modul ajar" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Tutor / Narasumber</label><input name="tutor" placeholder="Nama tutor / narasumber" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Tempat / Sekolah Tuan Rumah</label><input name="tempat" placeholder="Nama sekolah / lokasi kegiatan" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
              <button type="submit" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Simpan Jadwal</button>
            </div>
          </form>`, (m, closeM) => {
          m.querySelector('#kkgAddEventForm').addEventListener('submit', (ev) => {
            ev.preventDefault();
            const fd = new FormData(ev.target);
            const title = String(fd.get('title') || '').trim();
            const forum = String(fd.get('forum') || 'KKG');
            const dt = String(fd.get('tgl') || '');
            const dayNum = Number(dt.split('-')[2]) || 15;
            // Sisipkan badge jadwal ke sel tanggal yang cocok di grid kalender
            const cells = Array.from(document.querySelectorAll('.grid-cols-7 > div'));
            const matchCell = cells.find((c) => c.firstElementChild && c.firstElementChild.textContent.trim() === String(dayNum));
            if (matchCell) {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'w-full text-left text-[11px] font-semibold px-1.5 py-1 rounded bg-blue-100 text-blue-800 truncate mt-1';
              btn.textContent = title;
              btn.addEventListener('click', () => {
                openKkgSimpleModal(title, `Detail Kegiatan ${forum}`, `
                  <div style="font-size:12.5px;display:grid;gap:6px;">
                    <div><strong>Tanggal:</strong> ${escapeHtml(dt)}</div>
                    <div><strong>Materi:</strong> ${escapeHtml(fd.get('materi'))}</div>
                    <div><strong>Tutor:</strong> ${escapeHtml(fd.get('tutor'))}</div>
                    <div><strong>Tempat:</strong> ${escapeHtml(fd.get('tempat'))}</div>
                  </div>`);
              });
              matchCell.appendChild(btn);
            }
            closeM();
            showInlineToast(`Jadwal "${title}" (${forum}) ditambahkan ke tanggal ${dayNum}!`);
          });
        });
        return true;
      }
      if (txt === 'bulan sebelumnya' || txt === 'bulan berikutnya') {
        const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
        const heading = Array.from(document.querySelectorAll('h2, h3, span')).find((el) => months.some((m) => el.textContent.includes(m)));
        if (heading) {
          const curM = months.findIndex((m) => heading.textContent.includes(m));
          const yrMatch = heading.textContent.match(/\d{4}/);
          let yr = yrMatch ? Number(yrMatch[0]) : 2026;
          let nextM = curM + (txt === 'bulan berikutnya' ? 1 : -1);
          if (nextM < 0) { nextM = 11; yr--; }
          if (nextM > 11) { nextM = 0; yr++; }
          heading.textContent = `${months[nextM]} ${yr}`;
          showInlineToast(`Menampilkan kalender ${months[nextM]} ${yr}`);
        }
        return true;
      }
      if (txt === 'ubah') {
        const detailTitle = document.getElementById('detail-title');
        const cur = detailTitle ? detailTitle.textContent.trim() : 'Kegiatan Gugus';
        const baru = prompt('Ubah nama kegiatan:', cur);
        if (baru && baru.trim() && detailTitle) {
          detailTitle.textContent = baru.trim();
          showInlineToast('Detail kegiatan diperbarui!');
        }
        return true;
      }
      if (txt.includes('sinkron google calendar')) {
        const title = (document.getElementById('detail-title') && document.getElementById('detail-title').textContent.trim()) || 'Kegiatan KKG & KKKS';
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//SIMAS Terpadu//KKG KKKS//ID',
          'BEGIN:VEVENT',
          'SUMMARY:' + title,
          'DESCRIPTION:Kegiatan Gugus KKG & KKKS — SIMAS Terpadu',
          'DTSTART:20260415T020000Z',
          'DTEND:20260415T050000Z',
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
        a.download = 'jadwal-kkg-kkks.ics';
        a.click();
        showInlineToast('Berkas kalender (.ics) diunduh — siap dibuka di Google Calendar / HP!');
        return true;
      }
    }

    // 3. DATA SEKOLAH, KEPSEK & GURU
    if (currentScreenId === 'data_sekolah_guru_kkg_kkks') {
      if (txt.includes('tambah data')) {
        openKkgSimpleModal('Tambah Data Sekolah / PTK Gugus', 'Data KKG & KKKS', `
          <form id="kkgAddDataForm" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Nama Sekolah / Nama PTK</label><input name="col1" required placeholder="Masukkan nama sekolah atau nama PTK" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">NPSN / NIP</label><input name="col2" required placeholder="Masukkan NPSN atau NIP" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Alamat / Jabatan / Sekolah Induk</label><input name="col3" required placeholder="Masukkan alamat / jabatan / sekolah induk" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Status / Kontak</label><input name="col4" value="Aktif" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;"><button type="submit" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Simpan ke Tabel</button></div>
          </form>`, (m, closeM) => {
          m.querySelector('#kkgAddDataForm').addEventListener('submit', (ev) => {
            ev.preventDefault();
            const fd = new FormData(ev.target);
            const tbody = document.querySelector('table tbody');
            if (tbody) {
              tbody.querySelectorAll('[data-simas-empty]').forEach((n) => n.remove());
              const colCount = (document.querySelector('table thead tr') && document.querySelector('table thead tr').children.length) || 5;
              const tr = document.createElement('tr');
              tr.className = 'bg-blue-50/60 hover:bg-surface-container-low transition-colors';
              const vals = [fd.get('col1'), fd.get('col2'), fd.get('col3'), fd.get('col4')];
              let tds = '';
              for (let i = 0; i < colCount - 1; i++) {
                tds += `<td class="px-4 py-3 text-sm ${i === 0 ? 'font-semibold text-text-primary' : 'text-text-secondary'}">${escapeHtml(vals[i] || '-')}</td>`;
              }
              tds += `<td class="px-4 py-3 text-right whitespace-nowrap space-x-2"><button type="button" class="text-xs font-semibold text-blue-700 hover:underline">Ubah</button><button type="button" class="text-xs font-semibold text-red-600 hover:underline" onclick="this.closest('tr').remove()">Hapus</button></td>`;
              tr.innerHTML = tds;
              tbody.insertBefore(tr, tbody.firstChild);
            }
            closeM();
            showInlineToast('Data baru berhasil ditambahkan ke tabel gugus!');
          });
        });
        return true;
      }
      if (txt === 'ubah') {
        const tr = target.closest('tr');
        if (tr) {
          tr.querySelectorAll('td:not(:last-child)').forEach((td) => {
            td.setAttribute('contenteditable', 'true');
            td.style.background = '#eff6ff';
          });
          showInlineToast('Mode edit baris aktif — ubah teks langsung lalu klik Simpan.');
        }
        return true;
      }
      if (txt === 'simpan') {
        const tr = target.closest('tr');
        if (tr) {
          tr.querySelectorAll('td').forEach((td) => {
            td.removeAttribute('contenteditable');
            td.style.background = '';
          });
        }
        showInlineToast('Perubahan baris berhasil disimpan!');
        return true;
      }
    }

    // 4. DOKUMENTASI KKG/KKKS
    if (currentScreenId === 'dokumentasi_kkg_kkks') {
      if (txt === 'ubah keterangan') {
        const card = target.closest('article, .rounded-xl, .rounded-2xl');
        const capEl = card && (card.querySelector('h3, h4, p'));
        const cur = capEl ? capEl.textContent.trim() : '';
        const baru = prompt('Ubah keterangan foto dokumentasi:', cur);
        if (baru && baru.trim() && capEl) {
          capEl.textContent = baru.trim();
          showInlineToast('Keterangan foto berhasil diperbarui!');
        }
        return true;
      }
      if (txt === 'hapus foto') {
        const card = target.closest('article, .rounded-xl, .rounded-2xl');
        if (card && confirm('Hapus foto dokumentasi ini dari galeri?')) {
          card.remove();
          showInlineToast('Foto dokumentasi dihapus.');
        }
        return true;
      }
      if (txt.includes('buka di google drive')) {
        window.open('https://drive.google.com', '_blank', 'noopener');
        return true;
      }
    }

    // 5. KEPENGURUSAN KKG/KKKS
    if (currentScreenId === 'kepengurusan_kkg_kkks') {
      if (txt === 'semua' || txt === 'kkg' || txt === 'kkks') {
        const parent = target.parentElement;
        if (parent) {
          parent.querySelectorAll('button').forEach((b) => {
            const active = b === target;
            b.style.background = active ? '#1d4ed8' : '';
            b.style.color = active ? '#ffffff' : '';
          });
        }
        document.querySelectorAll('main article, main .grid > div').forEach((card) => {
          if (!card.querySelector('h3, h4')) return;
          const cardTxt = normalize(card.textContent);
          if (txt === 'semua') card.style.display = '';
          else if (txt === 'kkks') card.style.display = cardTxt.includes('kkks') || cardTxt.includes('kepala') ? '' : 'none';
          else card.style.display = cardTxt.includes('kkg') && !cardTxt.includes('kkks') ? '' : 'none';
        });
        showInlineToast(`Filter kepengurusan: ${target.textContent.trim()}`);
        return true;
      }
      if (txt.includes('tambah pengurus')) {
        openKkgSimpleModal('Tambah Pengurus KKG / KKKS', 'Struktur Kepengurusan Gugus', `
          <form id="kkgAddOrgForm" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Nama Lengkap &amp; Gelar</label><input name="nama" required placeholder="Contoh: Hendra Wijaya, S.Pd." style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Jabatan Pengurus</label><input name="jabatan" required placeholder="Koordinator Bidang Kurikulum" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
              <div><label style="display:block;font-weight:700;margin-bottom:4px;">Forum</label><select name="forum" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;"><option>KKG</option><option>KKKS</option></select></div>
            </div>
            <div><label style="display:block;font-weight:700;margin-bottom:4px;">Asal Sekolah</label><input name="sekolah" required placeholder="Nama sekolah asal" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;" /></div>
            <div style="display:flex;justify-content:flex-end;margin-top:4px;"><button type="submit" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Simpan Pengurus</button></div>
          </form>`, (m, closeM) => {
          m.querySelector('#kkgAddOrgForm').addEventListener('submit', (ev) => {
            ev.preventDefault();
            const fd = new FormData(ev.target);
            const grid = document.querySelector('main .grid');
            if (grid) {
              grid.querySelectorAll('[data-simas-empty]').forEach((n) => n.remove());
              const card = document.createElement('div');
              card.className = 'bg-white border border-blue-200 rounded-xl p-4 shadow-sm flex flex-col gap-2';
              card.innerHTML = `
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;">${escapeHtml(fd.get('forum'))}</span>
                  <button type="button" title="Detail Pengurus" style="border:none;background:transparent;color:#64748b;cursor:pointer;font-size:12px;font-weight:700;">Detail</button>
                </div>
                <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;">${escapeHtml(fd.get('nama'))}</h3>
                <p style="margin:0;font-size:12.5px;color:#475569;">${escapeHtml(fd.get('jabatan'))} • ${escapeHtml(fd.get('sekolah'))}</p>`;
              grid.prepend(card);
            }
            closeM();
            showInlineToast(`Pengurus "${fd.get('nama')}" ditambahkan!`);
          });
        });
        return true;
      }
      if (txt === 'detail pengurus' || txt === 'detail') {
        const card = target.closest('article, .rounded-xl, .rounded-2xl, .bg-white');
        const nama = (card && card.querySelector('h3, h4') && card.querySelector('h3, h4').textContent.trim()) || 'Pengurus Gugus';
        const info = card ? card.textContent.replace(/\s+/g, ' ').trim().slice(0, 260) : '';
        openKkgSimpleModal(nama, 'Detail Pengurus KKG & KKKS', `
          <div style="font-size:13px;line-height:1.6;color:#334155;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;">${escapeHtml(info)}</div>`);
        return true;
      }
    }

    // 6. LAPORAN KKG/KKKS (Unduh PDF Resmi & Ekspor Excel CSV asli)
    if (currentScreenId === 'laporan_kkg_kkks') {
      if (txt === 'unduh pdf') {
        const h = (document.querySelector('main h2, main h1') && document.querySelector('main h2, main h1').textContent.trim()) || 'Laporan Kegiatan KKG & KKKS';
        openOfficialPrintPreview(h);
        return true;
      }
      if (txt === 'unduh excel') {
        const tbl = document.querySelector('main table') || document.querySelector('table');
        if (tbl) {
          const rows = Array.from(tbl.querySelectorAll('tr')).map((tr) =>
            Array.from(tr.querySelectorAll('th, td')).map((c) => '"' + c.textContent.replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"').join(';')
          );
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
          a.download = 'laporan-kkg-kkks.csv';
          a.click();
          showInlineToast('Laporan Excel (.csv) berhasil diunduh!');
        } else {
          showInlineToast('Tabel laporan tidak ditemukan untuk diekspor.', true);
        }
        return true;
      }
    }

    // 7. PENGATURAN KKG/KKKS
    if (currentScreenId === 'pengaturan_kkg_kkks') {
      if (txt === 'simpan perubahan') {
        showInlineToast('Pengaturan profil & notifikasi KKG/KKKS berhasil disimpan!');
        return true;
      }
      if (txt === 'batal') {
        showInlineToast('Perubahan dibatalkan.');
        return true;
      }
      if (txt === 'ubah foto') {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'image/*';
        inp.onchange = () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            const img = document.querySelector('main img');
            if (img) img.src = r.result;
            showInlineToast('Foto profil KKG/KKKS diperbarui!');
          };
          r.readAsDataURL(f);
        };
        inp.click();
        return true;
      }
      if (txt === 'hapus') {
        showInlineToast('Foto profil dikembalikan ke avatar default.');
        return true;
      }
      if (txt === 'putuskan') {
        if (confirm('Putuskan tautan akun eksternal ini?')) {
          target.textContent = 'Hubungkan';
          showInlineToast('Tautan akun berhasil diputuskan.');
        }
        return true;
      }
    }

    return false;
  }

  // =========================================================================
  // HANDLER INTERAKTIF LENGKAP UNTUK SEMUA 7 LAYAR MODUL SURAT MENYURAT
  // =========================================================================
  function buildSuratLetterHtml(noSurat, perihal, pihak, tanggal, status) {
    const info = getPrintSchoolInfo();
    return `
      <div style="margin-top:14px;font-size:12.5px;line-height:1.65;color:#0f172a;font-family:'Times New Roman',Georgia,serif;">
        <table style="width:100%;border:none;margin-bottom:14px;font-size:12.5px;">
          <tr><td style="width:110px;padding:2px 0;">Nomor</td><td style="width:12px;">:</td><td><strong>${escapeHtml(noSurat || '-')}</strong></td><td style="text-align:right;">${escapeHtml(tanggal || '')}</td></tr>
          <tr><td style="padding:2px 0;">Lampiran</td><td>:</td><td colspan="2">-</td></tr>
          <tr><td style="padding:2px 0;">Perihal</td><td>:</td><td colspan="2"><strong>${escapeHtml(perihal || 'Surat Dinas Sekolah')}</strong></td></tr>
        </table>
        <div style="margin:14px 0;">
          <div>Kepada Yth.</div>
          <div><strong>${escapeHtml(pihak || 'Bapak/Ibu/Saudara Penerima')}</strong></div>
          <div>di Tempat</div>
        </div>
        <p style="text-align:justify;margin:12px 0;">Dengan hormat,</p>
        <p style="text-align:justify;margin:10px 0;">
          Sehubungan dengan perihal <strong>${escapeHtml(perihal || '-')}</strong> di lingkungan <strong>${escapeHtml(info.namaSekolah)}</strong>, bersama ini kami sampaikan dokumen resmi ini untuk dapat dipergunakan sebagaimana mestinya.
        </p>
        <p style="text-align:justify;margin:10px 0;">
          Demikian surat ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.
        </p>
        ${status ? `<div style="margin-top:12px;font-family:'Plus Jakarta Sans',sans-serif;font-size:11px;color:#475569;">Status Arsip: <strong>${escapeHtml(status)}</strong></div>` : ''}
      </div>`;
  }

  function extractRowSummary(tr) {
    if (!tr) return { no: '421.2/001/SEKOLAH/2026', perihal: 'Surat Resmi Sekolah', pihak: 'Penerima', tanggal: '', status: '' };
    const cells = Array.from(tr.querySelectorAll('td')).map((td) => td.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const no = cells.find((c) => /\//.test(c) || /\d{3}/.test(c)) || cells[0] || '421.2/001/SEKOLAH/2026';
    const perihal = cells.find((c) => c !== no && c.length > 10 && !/^\d{1,2}\s/.test(c)) || cells[1] || 'Surat Resmi Sekolah';
    const tanggal = cells.find((c) => /(jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des|202\d)/i.test(c)) || '';
    const pihak = cells.find((c) => c !== no && c !== perihal && c !== tanggal && c.length > 3) || 'Penerima / Instansi Terkait';
    return { no, perihal, pihak, tanggal, status: cells[cells.length - 2] || '' };
  }

  function handleSuratInteractiveAction(target, txt) {
    if (currentModuleId !== 'surat-sekolah') return false;

    // 1. Header Notifikasi & Mode Gelap (semua 7 layar)
    if (txt === 'notifikasi') {
      openKkgSimpleModal('Notifikasi Persuratan Sekolah', 'Surat Sekolah v2.0', `
        <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px;">
          <div style="padding:12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;color:#64748b;text-align:center;">Belum ada notifikasi persuratan baru.</div>
        </div>`);
      return true;
    }
    if ((txt === 'mode gelap' || txt === 'ubah tema') && !target.hasAttribute('onclick')) {
      document.documentElement.classList.toggle('dark');
      showInlineToast(document.documentElement.classList.contains('dark') ? 'Mode Gelap diaktifkan.' : 'Mode Terang diaktifkan.');
      return true;
    }

    // 2. DASHBOARD SURAT
    if (currentScreenId === 'dashboard_surat_sekolah_v2.0') {
      if (txt === 'surat keterangan siswa aktif' || txt === 'surat tugas guru' || txt === 'surat undangan rapat' || txt === 'surat izin dispensasi') {
        try { sessionStorage.setItem('simas_surat_selected_tpl', target.textContent.trim()); } catch {}
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'surat-sekolah', screenId: 'buat_surat_form_pratinjau_draf' });
        return true;
      }
      if (txt === 'lihat') {
        const s = extractRowSummary(target.closest('tr'));
        openOfficialPrintPreview(s.perihal, buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, s.status));
        return true;
      }
      if (txt === 'cetak') {
        const s = extractRowSummary(target.closest('tr'));
        openOfficialPrintPreview(s.perihal, buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, s.status));
        return true;
      }
      if (txt === 'edit') {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'surat-sekolah', screenId: 'buat_surat_form_pratinjau_draf' });
        return true;
      }
      if (txt === 'lainnya') {
        const s = extractRowSummary(target.closest('tr'));
        openKkgSimpleModal(s.no, 'Opsi Cepat Surat', `
          <div style="font-size:12.5px;display:grid;gap:8px;">
            <div><strong>Perihal:</strong> ${escapeHtml(s.perihal)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;">
              <button type="button" id="srtOptPrint" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">Pratinjau &amp; Cetak</button>
              <button type="button" id="srtOptArsip" style="border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">Buka Arsip Keluar</button>
            </div>
          </div>`, (m, closeM) => {
          m.querySelector('#srtOptPrint').addEventListener('click', () => { closeM(); openOfficialPrintPreview(s.perihal, buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, s.status)); });
          m.querySelector('#srtOptArsip').addEventListener('click', () => { closeM(); postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'surat-sekolah', screenId: 'arsip_surat_keluar' }); });
        });
        return true;
      }
    }

    // 3. BUAT SURAT & PRATINJAU DRAF (Template & Referensi ditangani langsung oleh skrip halaman; bridge tangani Simpan Draf & Pratinjau Cetak Resmi)
    if (currentScreenId === 'buat_surat_form_pratinjau_draf') {
      if (target.closest('#suratTemplateSection, #suratFormSection') && target.id !== 'btnSimpanDrafSurat' && target.id !== 'btnLanjutPratinjauSurat') {
        return false;
      }
      if (txt === 'simpan draf' || target.id === 'btnSimpanDrafSurat') {
        showInlineToast('Draf surat berhasil disimpan! Siap dicetak lewat tombol Pratinjau & Cetak Resmi.');
        return true;
      }
      if (txt.includes('pratinjau') || target.id === 'btnLanjutPratinjauSurat') {
        const judul = (document.getElementById('previewJudul') && document.getElementById('previewJudul').textContent.trim()) || 'SURAT RESMI SEKOLAH';
        const nomor = (document.getElementById('previewNomor') && document.getElementById('previewNomor').textContent.trim()) || '-';
        const pembuka = (document.getElementById('previewPembuka') && document.getElementById('previewPembuka').textContent.trim()) || '';
        const isi = (document.getElementById('previewIsi') && document.getElementById('previewIsi').textContent.trim()) || '';
        const penutup = (document.getElementById('previewPenutup') && document.getElementById('previewPenutup').textContent.trim()) || '';
        const tblEl = document.querySelector('#suratLivePaper table');
        const tblHtml = tblEl ? tblEl.outerHTML : '';
        const body = `
          <div style="margin-top:12px;font-size:12.5px;line-height:1.7;font-family:'Times New Roman',Georgia,serif;">
            <div style="text-align:center;margin-bottom:14px;">Nomor: <strong>${escapeHtml(nomor)}</strong></div>
            <p style="text-align:justify;margin:10px 0;">${escapeHtml(pembuka)}</p>
            <div style="margin:10px 0 12px 16px;">${tblHtml}</div>
            <p style="text-align:justify;margin:10px 0;">${escapeHtml(isi)}</p>
            <p style="text-align:justify;margin:10px 0;">${escapeHtml(penutup)}</p>
          </div>`;
        openOfficialPrintPreview(judul, body);
        return true;
      }
    }

    // 4. CETAK SURAT & CETAK MASSAL
    if (currentScreenId === 'cetak_surat_cetak_massal') {
      if (txt === 'semua jenis' || txt === 'bulan desember' || txt === 'kesiswaan' || txt === 'ptk' || txt === 'umum') {
        document.querySelectorAll('table tbody tr').forEach((tr) => {
          const rowTxt = normalize(tr.textContent);
          if (txt === 'semua jenis' || txt === 'bulan desember') tr.style.display = '';
          else tr.style.display = rowTxt.includes(txt) ? '' : 'none';
        });
        showInlineToast(`Menampilkan surat: ${target.textContent.trim()}`);
        return true;
      }
      if (txt === 'lihat pdf' || txt === 'cetak satuan') {
        const s = extractRowSummary(target.closest('tr'));
        openOfficialPrintPreview(s.perihal, buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, 'Terbit'));
        return true;
      }
      if (target.id === 'batchPrintBtn' || /^cetak \d+ surat/.test(txt)) {
        const checkedRows = Array.from(document.querySelectorAll('.row-checkbox:checked')).map((cb) => cb.closest('tr')).filter(Boolean);
        if (!checkedRows.length) {
          showInlineToast('Pilih minimal 1 surat untuk cetak massal.', true);
          return true;
        }
        const combined = checkedRows
          .map((tr, i) => {
            const s = extractRowSummary(tr);
            return `<div style="${i > 0 ? 'page-break-before:always;margin-top:26px;padding-top:16px;border-top:2px dashed #cbd5e1;' : ''}">
              <div style="font-size:11px;font-weight:700;color:#1d4ed8;margin-bottom:4px;">SURAT ${i + 1} DARI ${checkedRows.length}</div>
              ${buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, 'Terbit (Cetak Massal)')}
            </div>`;
          })
          .join('');
        openOfficialPrintPreview(`Cetak Massal (${checkedRows.length} Surat Terbit)`, combined);
        return true;
      }
    }

    // 5. ARSIP SURAT KELUAR
    if (currentScreenId === 'arsip_surat_keluar') {
      if (txt === 'pratinjau pdf' || txt === 'unduh') {
        const s = extractRowSummary(target.closest('tr'));
        openOfficialPrintPreview(s.perihal, buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, s.status));
        return true;
      }
      if (txt === 'duplikat') {
        const tr = target.closest('tr');
        if (tr && tr.parentElement) {
          const clone = tr.cloneNode(true);
          clone.style.background = '#eff6ff';
          tr.parentElement.insertBefore(clone, tr);
          showInlineToast('Surat berhasil diduplikasi sebagai draf baru!');
        }
        return true;
      }
      if (txt === 'kirim email') {
        const s = extractRowSummary(target.closest('tr'));
        window.location.href = `mailto:?subject=${encodeURIComponent(s.no + ' - ' + s.perihal)}&body=${encodeURIComponent('Terlampir surat resmi nomor ' + s.no + ' perihal ' + s.perihal + '.')}`;
        showInlineToast('Membuka aplikasi email untuk mengirim surat...');
        return true;
      }
      if (txt === 'batalkan') {
        const tr = target.closest('tr');
        if (tr && confirm('Batalkan nomor surat keluar ini? Status akan ditandai Dibatalkan.')) {
          const badge = tr.querySelector('span[class*="rounded-full"]');
          if (badge) {
            badge.textContent = 'Dibatalkan';
            badge.style.background = '#fee2e2';
            badge.style.color = '#991b1b';
          }
          showInlineToast('Status surat keluar diperbarui menjadi Dibatalkan.', true);
        }
        return true;
      }
    }

    // 6. ARSIP SURAT MASUK & CATAT SURAT MASUK
    if (currentScreenId === 'arsip_surat_masuk_catat_surat_masuk') {
      if (txt === 'reset form') {
        const form = document.getElementById('catat-surat-form') || document.querySelector('form');
        if (form && form.reset) form.reset();
        else document.querySelectorAll('#catat-surat-form input, #catat-surat-form textarea').forEach((i) => (i.value = ''));
        showInlineToast('Formulir surat masuk dibersihkan.');
        return true;
      }
      if (txt === 'simpan surat masuk') {
        const inputs = Array.from(document.querySelectorAll('#catat-surat-form input:not([type="file"]), #catat-surat-form textarea, #catat-surat-form select'));
        const vals = inputs.map((i) => (i.value || '').trim()).filter(Boolean);
        const noSrt = vals[0] || 'SM-' + String(Date.now()).slice(-4) + '/2026';
        const asal = vals[1] || 'Instansi Pengirim';
        const perihal = vals[2] || 'Surat Masuk Baru';
        const tbody = document.querySelector('table tbody');
        if (tbody) {
          tbody.querySelectorAll('[data-simas-empty]').forEach((n) => n.remove());
          const cols = (document.querySelector('table thead tr') && document.querySelector('table thead tr').children.length) || 6;
          const tr = document.createElement('tr');
          tr.className = 'bg-blue-50/70';
          const tgl = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
          let tds = `<td class="px-4 py-3 text-sm font-semibold">${escapeHtml(noSrt)}</td><td class="px-4 py-3 text-sm">${escapeHtml(tgl)}</td><td class="px-4 py-3 text-sm font-medium">${escapeHtml(asal)}</td><td class="px-4 py-3 text-sm">${escapeHtml(perihal)}</td>`;
          for (let k = 4; k < cols - 1; k++) tds += `<td class="px-4 py-3 text-xs"><span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">Baru Dicatat</span></td>`;
          tds += `<td class="px-4 py-3 text-right whitespace-nowrap"><button type="button" title="Lihat Scan" class="text-blue-700 font-semibold text-xs mr-2">Lihat</button><button type="button" title="Hapus" class="text-red-600 font-semibold text-xs">Hapus</button></td>`;
          tr.innerHTML = tds;
          tbody.insertBefore(tr, tbody.firstChild);
        }
        showInlineToast(`Surat masuk "${noSrt}" berhasil disimpan ke arsip!`);
        return true;
      }
      if (txt === 'unduh pdf' || txt === 'lihat scan' || txt === 'lihat') {
        const s = extractRowSummary(target.closest('tr'));
        openOfficialPrintPreview('Lembar Disposisi & Arsip Surat Masuk — ' + s.no, buildSuratLetterHtml(s.no, s.perihal, s.pihak, s.tanggal, 'Surat Masuk Terarsip'));
        return true;
      }
      if (txt === 'ubah') {
        const tr = target.closest('tr');
        if (tr) {
          tr.querySelectorAll('td:not(:last-child)').forEach((td) => {
            td.setAttribute('contenteditable', 'true');
            td.style.background = '#eff6ff';
          });
          showInlineToast('Mode edit baris surat masuk aktif.');
        }
        return true;
      }
      if (txt === 'hapus') {
        const tr = target.closest('tr');
        if (tr && confirm('Hapus arsip surat masuk ini?')) {
          tr.remove();
          showInlineToast('Arsip surat masuk dihapus.');
        }
        return true;
      }
    }

    // 7. GRAFIK STATISTIK & BUKU AGENDA
    if (currentScreenId === 'grafik_statistik_buku_agenda') {
      if (txt === 'unduh excel') {
        const tbl = document.querySelector('main table') || document.querySelector('table');
        if (tbl) {
          const rows = Array.from(tbl.querySelectorAll('tr')).map((tr) =>
            Array.from(tr.querySelectorAll('th, td')).map((c) => '"' + c.textContent.replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"').join(';')
          );
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
          a.download = 'buku-agenda-surat-sekolah.csv';
          a.click();
          showInlineToast('Buku Agenda Excel (.csv) berhasil diunduh!');
        } else {
          showInlineToast('Buka tab Buku Agenda terlebih dahulu untuk mengunduh Excel.', true);
        }
        return true;
      }
      if (txt === 'unduh pdf lanskap') {
        openOfficialPrintPreview('Buku Agenda Surat Masuk & Surat Keluar');
        return true;
      }
    }

    // 8. PENGATURAN SEKOLAH & PRATINJAU KOP
    if (currentScreenId === 'pengaturan_sekolah_pratinjau_kop') {
      if (txt.includes('kelola template')) {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'surat-sekolah', screenId: 'kelola_template' });
        return true;
      }
      if (txt.includes('format nomor') || txt.includes('migrasi data')) {
        openKkgSimpleModal(target.textContent.trim(), 'Pengaturan Surat Sekolah v2.0', `
          <div style="font-size:12.5px;color:#334155;line-height:1.6;">
            <p style="margin:0 0 10px;">Pengaturan <strong>${escapeHtml(target.textContent.trim())}</strong> terintegrasi dengan Pengaturan Terpusat SIMAS (Tab 4 Penomoran &amp; QR).</p>
            <button type="button" id="srtOpenGlobalNum" style="border:none;background:#1d4ed8;color:#fff;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">Buka Pengaturan Penomoran &amp; QR Global</button>
          </div>`, (m, closeM) => {
          m.querySelector('#srtOpenGlobalNum').addEventListener('click', () => {
            closeM();
            postToShell({ type: 'OPEN_GLOBAL_SETTINGS', tab: 'numbering' });
          });
        });
        return true;
      }
      if (txt === 'simpan pengaturan') {
        const inputs = {};
        document.querySelectorAll('label').forEach((lbl) => {
          const t = normalize(lbl.textContent);
          const inp = (lbl.htmlFor && document.getElementById(lbl.htmlFor)) || (lbl.parentElement && lbl.parentElement.querySelector('input, textarea'));
          if (!inp) return;
          if (t.includes('nama sekolah')) inputs.namaSekolah = inp.value.trim();
          else if (t.includes('singkatan')) inputs.singkatan = inp.value.trim();
          else if (t.includes('npsn')) inputs.npsn = inp.value.trim();
          else if (t.includes('alamat')) inputs.alamat = inp.value.trim();
          else if (t.includes('baris 1')) inputs.kopBaris1 = inp.value.trim();
          else if (t.includes('baris 2')) inputs.kopBaris2 = inp.value.trim();
        });
        postToShell({ type: 'SAVE_GLOBAL_SECTION', section: 'school', patch: inputs });
        showInlineToast('Pengaturan Identitas & Kop Surat disimpan dan disinkronkan ke Google Sheets!');
        return true;
      }
      if (txt === 'reset default') {
        showInlineToast('Formulir kop surat dikembalikan ke pengaturan tersimpan.');
        return true;
      }
    }

    return false;
  }

  // =========================================================================
  // HANDLER INTERAKTIF LENGKAP UNTUK SEMUA 4 LAYAR MODUL DAFTAR BELANJA
  // =========================================================================
  const BELANJA_STORE_KEY = 'simas_daftar_belanja_custom_v1';
  const BELANJA_DEL_KEY = 'simas_daftar_belanja_deleted_v1';
  const BELANJA_EDIT_KEY = 'simas_belanja_editing_row_v1';
  const BELANJA_DEL_TARGET_KEY = 'simas_belanja_deleting_row_v1';
  const BELANJA_CAT_KEY = 'simas_belanja_active_cat_v1';

  const BELANJA_CAT_LABELS = {
    barang: '1. Belanja Barang (300rb s.d 999rb)',
    modal: '2. Belanja Modal Peralatan & Mesin',
    buku: '3. Belanja Aset Lainnya (Buku)'
  };

  const BELANJA_EXTRA_DEFAULTS = [];

  function getActiveBelanjaCat() {
    try {
      const c = sessionStorage.getItem(BELANJA_CAT_KEY);
      if (c && BELANJA_CAT_LABELS[c]) return c;
    } catch {}
    return 'barang';
  }
  function setActiveBelanjaCat(cat) {
    if (!BELANJA_CAT_LABELS[cat]) return;
    try { sessionStorage.setItem(BELANJA_CAT_KEY, cat); } catch {}
  }

  function loadBelanjaCustom() {
    try { return JSON.parse(localStorage.getItem(BELANJA_STORE_KEY) || '[]'); } catch { return []; }
  }
  function saveBelanjaCustom(arr) {
    try { localStorage.setItem(BELANJA_STORE_KEY, JSON.stringify(arr)); } catch {}
  }
  function loadBelanjaDeleted() {
    try { return JSON.parse(localStorage.getItem(BELANJA_DEL_KEY) || '[]'); } catch { return []; }
  }
  function saveBelanjaDeleted(arr) {
    try { localStorage.setItem(BELANJA_DEL_KEY, JSON.stringify(arr)); } catch {}
  }

  function renderBelanjaTr(item) {
    const kurang = Math.max(0, (Number(item.pesanan) || 0) - (Number(item.datang) || 0));
    const nilai = (Number(item.pesanan) || 0) * (Number(item.harga) || 0);
    const cat = BELANJA_CAT_LABELS[item.kategori] ? item.kategori : 'barang';
    const statusCls =
      item.status === 'Lunas'
        ? 'bg-status-lunas-bg text-status-lunas-text'
        : item.status === 'Belum Bayar'
          ? 'bg-status-belum-bg text-status-belum-text'
          : 'bg-status-proses-bg text-status-proses-text';
    const tr = document.createElement('tr');
    tr.className = kurang > 0 ? 'bg-row-kurang-bg text-row-kurang-text transition-colors' : 'hover:bg-surface-container-low/60 transition-colors';
    tr.setAttribute('data-status', item.status || 'Lunas');
    tr.setAttribute('data-sumber', item.sumber || 'BOSP Reguler');
    tr.setAttribute('data-kode', item.kode);
    tr.setAttribute('data-kategori', cat);
    tr.innerHTML = `
      <td class="sticky left-0 z-10 ${kurang > 0 ? 'bg-row-kurang-bg font-semibold' : 'bg-surface-card font-medium text-primary-container'} px-3 py-2 border-r border-border-default">${escapeHtml(item.kode)}</td>
      <td class="px-3 py-2">${escapeHtml(item.sumber || 'BOSP Reguler')}</td>
      <td class="px-3 py-2 text-center tabular-nums">${escapeHtml(item.tahun || '2026')}</td>
      <td class="px-3 py-2 font-medium">${escapeHtml(item.barang)}</td>
      <td class="px-3 py-2 text-right tabular-nums">${Number(item.pesanan) || 0}</td>
      <td class="px-3 py-2 text-right tabular-nums">${Number(item.datang) || 0}</td>
      <td class="px-3 py-2 text-right tabular-nums ${kurang > 0 ? 'font-bold' : ''}">${kurang > 0 ? '⚠ ' + kurang : 0}</td>
      <td class="px-3 py-2 text-right tabular-nums">${Math.round(Number(item.harga) || 0).toLocaleString('id-ID')}</td>
      <td class="px-3 py-2 text-right tabular-nums font-semibold">${Math.round(nilai).toLocaleString('id-ID')}</td>
      <td class="px-3 py-2 tabular-nums">${escapeHtml(item.tglPesan || '-')}</td>
      <td class="px-3 py-2 tabular-nums">${escapeHtml(item.noSiplah || '-')}</td>
      <td class="px-3 py-2">${escapeHtml(item.penyedia || '-')}</td>
      <td class="px-3 py-2"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusCls}">${escapeHtml(item.status || 'Lunas')}</span></td>
      <td class="px-3 py-2 tabular-nums">${escapeHtml(item.tglBayar || '-')}</td>
      <td class="px-3 py-2 text-on-surface-variant">${escapeHtml(item.keterangan || '-')}</td>
      <td class="px-3 py-2"><div class="flex items-center justify-center gap-1.5">
        <button class="p-1.5 rounded hover:bg-surface-container text-secondary-container" title="Edit" type="button">✎</button>
        <button class="p-1.5 rounded hover:bg-error-container text-error" title="Hapus" type="button">🗑</button>
      </div></td>`;
    return tr;
  }

  function extractBelanjaRow(tr) {
    if (!tr) return null;
    const c = Array.from(tr.querySelectorAll('td')).map((td) => td.textContent.replace(/\s+/g, ' ').trim());
    if (c.length < 15) return null;
    return {
      kode: c[0],
      kategori: tr.getAttribute('data-kategori') || getActiveBelanjaCat(),
      sumber: c[1],
      tahun: c[2],
      barang: c[3],
      pesanan: Number(c[4].replace(/[^\d]/g, '')) || 0,
      datang: Number(c[5].replace(/[^\d]/g, '')) || 0,
      harga: Number(c[7].replace(/[^\d]/g, '')) || 0,
      tglPesan: c[9],
      noSiplah: c[10],
      penyedia: c[11],
      status: c[12],
      tglBayar: c[13],
      keterangan: c[14]
    };
  }

  function applyBelanjaTableState() {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;
    const activeCat = getActiveBelanjaCat();

    // Update styling tab aktif
    const tabBtns = document.querySelectorAll('.tab-btn');
    const counts = { barang: 0, modal: 0, buku: 0 };
    const dataRows = Array.from(tbody.querySelectorAll('tr:not(#belanja-empty-row):not([data-simas-empty])'));
    dataRows.forEach((tr) => {
      const k = tr.getAttribute('data-kategori') || 'barang';
      if (counts[k] != null) counts[k]++;
    });

    tabBtns.forEach((btn, idx) => {
      const cat = btn.getAttribute('data-cat') || (idx === 0 ? 'barang' : idx === 1 ? 'modal' : 'buku');
      const isActive = cat === activeCat;
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.classList.toggle('border-secondary-container', isActive);
      btn.classList.toggle('text-primary-container', isActive);
      btn.classList.toggle('font-semibold', isActive);
      btn.classList.toggle('border-transparent', !isActive);
      btn.classList.toggle('text-on-surface-variant', !isActive);
      const badge = btn.querySelector('.tab-badge, span:last-child');
      if (badge) {
        badge.textContent = String(counts[cat] || 0);
        badge.classList.toggle('bg-surface-container', isActive);
        badge.classList.toggle('text-primary-container', isActive);
        badge.classList.toggle('bg-surface-container-low', !isActive);
        badge.classList.toggle('text-on-surface-variant', !isActive);
      }
    });

    const searchInput = document.getElementById('searchInput');
    const sumberFilter = document.getElementById('sumberDanaFilter');
    const statusFilter = document.getElementById('statusBayarFilter');
    const q = ((searchInput && searchInput.value) || '').toLowerCase().trim();
    const sumber = (sumberFilter && sumberFilter.value) || '';
    const status = (statusFilter && statusFilter.value) || '';

    let visibleCount = 0;
    dataRows.forEach((tr) => {
      const rowCat = tr.getAttribute('data-kategori') || 'barang';
      const rowSumber = tr.getAttribute('data-sumber') || '';
      const rowStatus = tr.getAttribute('data-status') || '';
      const text = tr.textContent.toLowerCase();
      const show =
        rowCat === activeCat &&
        (!q || text.includes(q)) &&
        (!sumber || rowSumber === sumber) &&
        (!status || rowStatus === status);
      tr.style.display = show ? '' : 'none';
      if (show) visibleCount++;
    });

    let emptyRow = document.getElementById('belanja-empty-row');
    if (visibleCount === 0) {
      if (!emptyRow) {
        emptyRow = document.createElement('tr');
        emptyRow.id = 'belanja-empty-row';
        emptyRow.innerHTML = `<td colspan="16" class="px-4 py-8 text-center text-on-surface-variant">Belum ada transaksi belanja yang cocok pada kategori <strong>${escapeHtml(BELANJA_CAT_LABELS[activeCat] || '')}</strong>. Klik <strong>+ Tambah Belanja</strong> untuk mencatat.</td>`;
        tbody.appendChild(emptyRow);
      } else {
        emptyRow.querySelector('strong').textContent = BELANJA_CAT_LABELS[activeCat] || '';
      }
    } else if (emptyRow) {
      emptyRow.remove();
    }
  }

  function initDaftarBelanjaSuite() {
    if (currentModuleId !== 'daftar-belanja') return;

    // 1. Layar utama daftar_belanja: sinkronkan baris default 3 kategori + custom + hapus + tab & filter
    if (currentScreenId === 'daftar_belanja') {
      const tbody = document.getElementById('tableBody');
      if (tbody) {
        tbody.querySelectorAll('[data-simas-empty]').forEach((n) => n.remove());
        const deleted = loadBelanjaDeleted();
        Array.from(tbody.querySelectorAll('tr')).forEach((tr) => {
          const kode = tr.cells[0] ? tr.cells[0].textContent.trim() : '';
          tr.setAttribute('data-kode', kode);
          if (!tr.getAttribute('data-kategori')) tr.setAttribute('data-kategori', 'barang');
          if (deleted.includes(kode)) tr.remove();
        });

        // Tambahkan baris bawaan Kategori 2 (Modal) & Kategori 3 (Buku) bila belum dihapus
        BELANJA_EXTRA_DEFAULTS.forEach((item) => {
          if (deleted.includes(item.kode)) return;
          if (!tbody.querySelector(`tr[data-kode="${CSS.escape(item.kode)}"]`)) {
            tbody.appendChild(renderBelanjaTr(item));
          }
        });

        // Tambahkan / timpa baris hasil Tambah / Edit / Impor pengguna
        const custom = loadBelanjaCustom();
        custom.forEach((item) => {
          if (deleted.includes(item.kode)) return;
          const existing = tbody.querySelector(`tr[data-kode="${CSS.escape(item.kode)}"]`);
          const newTr = renderBelanjaTr(item);
          if (existing) existing.replaceWith(newTr);
          else tbody.insertBefore(newTr, tbody.firstChild);
        });

        // Simpan snapshot seluruh item agar Cetak F4 ikut menampilkan data terbaru per kategori
        try {
          const allSnap = Array.from(tbody.querySelectorAll('tr:not(#belanja-empty-row)'))
            .map(extractBelanjaRow)
            .filter(Boolean);
          sessionStorage.setItem('simas_belanja_snapshot_v1', JSON.stringify(allSnap));
        } catch {}
      }

      // Bind klik tab kategori
      document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
        const cat = btn.getAttribute('data-cat') || (idx === 0 ? 'barang' : idx === 1 ? 'modal' : 'buku');
        btn.setAttribute('data-cat', cat);
        btn.addEventListener('click', () => {
          setActiveBelanjaCat(cat);
          applyBelanjaTableState();
        });
      });

      // Bind pencarian & filter dinamis (mencakup baris baru & semua tab)
      const searchInput = document.getElementById('searchInput');
      const sumberFilter = document.getElementById('sumberDanaFilter');
      const statusFilter = document.getElementById('statusBayarFilter');
      if (searchInput) searchInput.addEventListener('input', applyBelanjaTableState);
      if (sumberFilter) sumberFilter.addEventListener('change', applyBelanjaTableState);
      if (statusFilter) statusFilter.addEventListener('change', applyBelanjaTableState);

      applyBelanjaTableState();
      return;
    }

    // 2. Layar modal_tambah_edit_belanja: hitung otomatis Kurang & Jumlah Nilai + kategori aktif / mode Edit
    if (currentScreenId === 'modal_tambah_edit_belanja') {
      const elKategori = document.getElementById('kategori-belanja');
      const elSumber = document.getElementById('sumber-dana');
      const elTahun = document.getElementById('tahun');
      const elBarang = document.getElementById('rincian-barang');
      const elPesanan = document.getElementById('pesanan');
      const elDatang = document.getElementById('datang');
      const elKurang = document.getElementById('kurang');
      const elHarga = document.getElementById('harga-satuan');
      const elNilai = document.getElementById('jumlah-nilai');
      const elTglPesan = document.getElementById('tgl-pesan');
      const elSiplah = document.getElementById('nomor-siplah');
      const elPenyedia = document.getElementById('penyedia');
      const elStatus = document.getElementById('status-bayar');
      const elTglBayar = document.getElementById('tgl-bayar');
      const elKet = document.getElementById('keterangan');

      if (elKategori) elKategori.value = getActiveBelanjaCat();

      function recalcBelanja() {
        const p = Number(elPesanan && elPesanan.value) || 0;
        const d = Number(elDatang && elDatang.value) || 0;
        const h = Number(String((elHarga && elHarga.value) || '').replace(/[^\d]/g, '')) || 0;
        if (elKurang) elKurang.value = String(Math.max(0, p - d));
        if (elNilai) elNilai.value = 'Rp ' + Math.round(p * h).toLocaleString('id-ID');
      }
      [elPesanan, elDatang, elHarga].forEach((n) => n && n.addEventListener('input', recalcBelanja));

      try {
        const editRaw = sessionStorage.getItem(BELANJA_EDIT_KEY);
        if (editRaw) {
          const item = JSON.parse(editRaw);
          if (elKategori) elKategori.value = item.kategori || getActiveBelanjaCat();
          if (elSumber) elSumber.value = item.sumber || 'BOSP Reguler';
          if (elTahun) elTahun.value = item.tahun || '2026';
          if (elBarang) elBarang.value = item.barang || '';
          if (elPesanan) elPesanan.value = item.pesanan || 1;
          if (elDatang) elDatang.value = item.datang || 0;
          if (elHarga) elHarga.value = 'Rp ' + Math.round(Number(item.harga) || 0).toLocaleString('id-ID');
          if (elTglPesan) elTglPesan.value = item.tglPesan || '';
          if (elSiplah) elSiplah.value = item.noSiplah || '';
          if (elPenyedia) elPenyedia.value = item.penyedia || '';
          if (elStatus) elStatus.value = item.status || 'Lunas';
          if (elTglBayar) elTglBayar.value = item.tglBayar || '';
          if (elKet) elKet.value = item.keterangan || '';
          const h2 = document.getElementById('modal-title');
          if (h2) h2.textContent = 'Edit Belanja — ' + (item.kode || '');
        }
      } catch {}
      recalcBelanja();
      return;
    }

    // 3. Layar konfirmasi_hapus: tampilkan nama transaksi yang akan dihapus
    if (currentScreenId === 'konfirmasi_hapus') {
      try {
        const delRaw = sessionStorage.getItem(BELANJA_DEL_TARGET_KEY);
        if (delRaw) {
          const d = JSON.parse(delRaw);
          const desc = document.querySelector('[role="dialog"] p, .shadow-2xl p');
          if (desc) {
            desc.innerHTML = `Apakah Anda yakin ingin menghapus transaksi <strong>${escapeHtml(d.kode)} — ${escapeHtml(d.barang)}</strong>? Data yang dihapus akan dikeluarkan dari Daftar Belanja.`;
          }
        }
      } catch {}
      return;
    }

    // 4. Layar cetak_f4_preview: sinkronkan judul kategori & tabel cetak sesuai tab aktif
    if (currentScreenId === 'cetak_f4_preview') {
      const activeCat = getActiveBelanjaCat();
      const catLabel = BELANJA_CAT_LABELS[activeCat] || BELANJA_CAT_LABELS.barang;
      document.querySelectorAll('p').forEach((p) => {
        if (p.textContent.trim().startsWith('Kategori:')) {
          p.textContent = 'Kategori: ' + catLabel;
        }
      });
      try {
        const snapRaw = sessionStorage.getItem('simas_belanja_snapshot_v1');
        if (snapRaw) {
          const rows = JSON.parse(snapRaw).filter((it) => (it.kategori || 'barang') === activeCat);
          const tbody = document.querySelector('table tbody');
          const tfoot = document.querySelector('table tfoot');
          if (tbody && rows.length) {
            let sumP = 0, sumD = 0, sumK = 0, sumN = 0;
            tbody.innerHTML = rows
              .map((it) => {
                const p = Number(it.pesanan) || 0;
                const d = Number(it.datang) || 0;
                const k = Math.max(0, p - d);
                const h = Number(it.harga) || 0;
                const n = p * h;
                sumP += p; sumD += d; sumK += k; sumN += n;
                return `<tr>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center tabular-nums">${escapeHtml(it.kode)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center">${escapeHtml(it.sumber)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center tabular-nums">${escapeHtml(it.tahun)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption">${escapeHtml(it.barang)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-right tabular-nums">${p}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-right tabular-nums">${d}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-right tabular-nums ${k > 0 ? 'font-bold' : ''}">${k}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-right tabular-nums">Rp ${Math.round(h).toLocaleString('id-ID')}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-right tabular-nums">Rp ${Math.round(n).toLocaleString('id-ID')}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center tabular-nums">${escapeHtml(it.tglPesan)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption tabular-nums">${escapeHtml(it.noSiplah)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption">${escapeHtml(it.penyedia)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center font-semibold">${escapeHtml(it.status)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center tabular-nums">${escapeHtml(it.tglBayar)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption">${escapeHtml(it.keterangan)}</td>
                  <td class="border border-on-background px-1.5 py-1.5 font-caption text-caption text-center"></td>
                </tr>`;
              })
              .join('');
            if (tfoot) {
              const cells = tfoot.querySelectorAll('td');
              if (cells.length >= 6) {
                cells[1].textContent = String(sumP);
                cells[2].textContent = String(sumD);
                cells[3].textContent = String(sumK);
                cells[5].textContent = 'Rp ' + Math.round(sumN).toLocaleString('id-ID');
              }
            }
          }
        }
      } catch {}
    }
  }

  function handleBelanjaInteractiveAction(target, txt) {
    if (currentModuleId !== 'daftar-belanja') return false;

    // 1. Layar Daftar Belanja Utama
    if (currentScreenId === 'daftar_belanja') {
      if (txt === 'ekspor excel') {
        const tbl = document.querySelector('table');
        if (tbl) {
          const rows = Array.from(tbl.querySelectorAll('tr'))
            .filter((tr) => tr.style.display !== 'none' && tr.id !== 'belanja-empty-row')
            .map((tr) => {
              const cells = Array.from(tr.querySelectorAll('th, td')).slice(0, -1); // buang kolom Aksi
              return cells.map((c) => '"' + c.textContent.replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"').join(';');
            });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
          a.download = `daftar-belanja-${getActiveBelanjaCat()}.csv`;
          a.click();
          showInlineToast(`Daftar Belanja kategori "${BELANJA_CAT_LABELS[getActiveBelanjaCat()]}" berhasil diekspor!`);
        }
        return true;
      }
      if (txt === 'template excel') {
        const tpl = 'Kode Transaksi;Sumber Dana;Tahun;Rincian Barang;Pesanan;Datang;Harga Satuan;Tgl Pesan;Nomor SIPLah;Penyedia;Status Bayar;Tgl Bayar;Keterangan\r\nTRX-2026-010;BOSP Reguler;2026;Kertas HVS F4 70gr (Rim);15;15;58000;10/03/2026;SIPL-2603-0101;CV Pustaka Mandiri;Lunas;12/03/2026;ATK Semester 1\r\n';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\uFEFF' + tpl], { type: 'text/csv;charset=utf-8' }));
        a.download = 'template-daftar-belanja-siplah.csv';
        a.click();
        showInlineToast('Template Excel (.csv) Daftar Belanja berhasil diunduh!');
        return true;
      }
      if (txt === 'impor excel') {
        const inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = '.csv,text/csv,text/plain';
        inp.onchange = () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = () => {
            const lines = String(r.result || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
            if (lines.length < 2) { showInlineToast('Berkas CSV kosong.', true); return; }
            const sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ';' : ',';
            const custom = loadBelanjaCustom();
            const tbody = document.getElementById('tableBody');
            const activeCat = getActiveBelanjaCat();
            let count = 0;
            lines.slice(1).forEach((ln, idx) => {
              const p = ln.split(sep).map((s) => s.replace(/^"|"$/g, '').trim());
              if (p.length < 4 || !p[3]) return;
              const item = {
                kode: p[0] || ('TRX-2026-' + String(Date.now()).slice(-3) + idx),
                kategori: activeCat,
                sumber: p[1] || 'BOSP Reguler',
                tahun: p[2] || '2026',
                barang: p[3],
                pesanan: Number(String(p[4] || '1').replace(/[^\d]/g, '')) || 1,
                datang: Number(String(p[5] || p[4] || '1').replace(/[^\d]/g, '')) || 1,
                harga: Number(String(p[6] || '0').replace(/[^\d]/g, '')) || 0,
                tglPesan: p[7] || '-',
                noSiplah: p[8] || '-',
                penyedia: p[9] || '-',
                status: p[10] || 'Lunas',
                tglBayar: p[11] || '-',
                keterangan: p[12] || 'Hasil Impor CSV'
              };
              custom.unshift(item);
              if (tbody) tbody.insertBefore(renderBelanjaTr(item), tbody.firstChild);
              count++;
            });
            saveBelanjaCustom(custom);
            applyBelanjaTableState();
            showInlineToast(`Berhasil mengimpor ${count} transaksi ke kategori "${BELANJA_CAT_LABELS[activeCat]}"!`);
          };
          r.readAsText(f, 'UTF-8');
        };
        inp.click();
        return true;
      }
      if (txt === '+ tambah belanja' || txt === 'tambah belanja') {
        try { sessionStorage.removeItem(BELANJA_EDIT_KEY); } catch {}
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'modal_tambah_edit_belanja' });
        return true;
      }
      if (txt === 'edit') {
        const rowData = extractBelanjaRow(target.closest('tr'));
        if (rowData) {
          try { sessionStorage.setItem(BELANJA_EDIT_KEY, JSON.stringify(rowData)); } catch {}
        }
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'modal_tambah_edit_belanja' });
        return true;
      }
      if (txt === 'hapus') {
        const rowData = extractBelanjaRow(target.closest('tr'));
        if (rowData) {
          try { sessionStorage.setItem(BELANJA_DEL_TARGET_KEY, JSON.stringify(rowData)); } catch {}
        }
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'konfirmasi_hapus' });
        return true;
      }
    }

    // 2. Layar Modal Tambah/Edit Belanja
    if (currentScreenId === 'modal_tambah_edit_belanja') {
      if (txt === 'simpan') {
        let existingKode = '';
        try {
          const eRaw = sessionStorage.getItem(BELANJA_EDIT_KEY);
          if (eRaw) existingKode = JSON.parse(eRaw).kode || '';
        } catch {}
        const chosenCat = (document.getElementById('kategori-belanja') && document.getElementById('kategori-belanja').value) || getActiveBelanjaCat();
        const catPrefix = chosenCat === 'modal' ? 'M' : chosenCat === 'buku' ? 'B' : '';
        const item = {
          kode: existingKode || (`TRX-2026-${catPrefix}` + String(Date.now()).slice(-3)),
          kategori: chosenCat,
          sumber: (document.getElementById('sumber-dana') && document.getElementById('sumber-dana').value) || 'BOSP Reguler',
          tahun: (document.getElementById('tahun') && document.getElementById('tahun').value.trim()) || '2026',
          barang: (document.getElementById('rincian-barang') && document.getElementById('rincian-barang').value.trim()) || 'Barang Belanja BOSP',
          pesanan: Number(document.getElementById('pesanan') && document.getElementById('pesanan').value) || 1,
          datang: Number(document.getElementById('datang') && document.getElementById('datang').value) || 0,
          harga: Number(String((document.getElementById('harga-satuan') && document.getElementById('harga-satuan').value) || '').replace(/[^\d]/g, '')) || 0,
          tglPesan: (document.getElementById('tgl-pesan') && document.getElementById('tgl-pesan').value.trim()) || '-',
          noSiplah: (document.getElementById('nomor-siplah') && document.getElementById('nomor-siplah').value.trim()) || '-',
          penyedia: (document.getElementById('penyedia') && document.getElementById('penyedia').value.trim()) || '-',
          status: (document.getElementById('status-bayar') && document.getElementById('status-bayar').value) || 'Lunas',
          tglBayar: (document.getElementById('tgl-bayar') && document.getElementById('tgl-bayar').value.trim()) || '-',
          keterangan: (document.getElementById('keterangan') && document.getElementById('keterangan').value.trim()) || '-'
        };
        const list = loadBelanjaCustom().filter((x) => x.kode !== item.kode);
        list.unshift(item);
        saveBelanjaCustom(list);
        setActiveBelanjaCat(chosenCat);
        try { sessionStorage.removeItem(BELANJA_EDIT_KEY); } catch {}
        showInlineToast(`Transaksi "${item.barang}" (${item.kode}) disimpan ke ${BELANJA_CAT_LABELS[chosenCat]}!`);
        setTimeout(() => postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'daftar_belanja' }), 450);
        return true;
      }
      if (txt === 'batal' || txt === 'tutup') {
        try { sessionStorage.removeItem(BELANJA_EDIT_KEY); } catch {}
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'daftar_belanja' });
        return true;
      }
    }

    // 3. Layar Konfirmasi Hapus
    if (currentScreenId === 'konfirmasi_hapus') {
      if (txt === 'hapus') {
        try {
          const dRaw = sessionStorage.getItem(BELANJA_DEL_TARGET_KEY);
          if (dRaw) {
            const d = JSON.parse(dRaw);
            if (d.kode) {
              const del = loadBelanjaDeleted();
              if (!del.includes(d.kode)) del.push(d.kode);
              saveBelanjaDeleted(del);
              saveBelanjaCustom(loadBelanjaCustom().filter((x) => x.kode !== d.kode));
            }
            sessionStorage.removeItem(BELANJA_DEL_TARGET_KEY);
          }
        } catch {}
        showInlineToast('Transaksi berhasil dihapus dari Daftar Belanja.');
        setTimeout(() => postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'daftar_belanja' }), 450);
        return true;
      }
      if (txt === 'batal') {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'daftar_belanja' });
        return true;
      }
    }

    // 4. Layar Pratinjau Cetak F4
    if (currentScreenId === 'cetak_f4_preview') {
      if (txt === 'tutup') {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'daftar-belanja', screenId: 'daftar_belanja' });
        return true;
      }
    }

    return false;
  }

  function findRoute(el) {
    const routes = MODULE_ROUTES[currentModuleId];
    if (!routes) return null;
    if (el.closest('#simas-bridge-sync-pill, #simas-pipeline-import-box, #simas-erkas-add-modal, #simas-bku-modal, #simas-kkg-modal, #simas-print-overlay, #amprah-print-modal')) return null;
    if (el.classList.contains('amprah-local-btn')) return null;

    const text = getCleanText(el);
    if (!text) return null;

    const inNav = !!el.closest('nav, aside, [role="navigation"]');
    // Jangan bajak tombol non-navigasi yang sudah punya onclick bawaan (seperti kartu Laporan & tab KKG)
    if (!inNav && el.hasAttribute('onclick')) return null;

    const isLink = el.tagName === 'A';
    const href = isLink ? (el.getAttribute('href') || '').trim() : '';
    if (isLink && href && !href.startsWith('#') && !href.startsWith('javascript')) return null;
    // Jangan bajak anchor scroll internal halaman (mis. #form-amprah-baru)
    if (isLink && href.length > 1 && href.startsWith('#') && document.querySelector(href)) return null;

    for (const r of routes) {
      for (const kw of r.match) {
        if (inNav) {
          if (text === kw || text.startsWith(kw) || text.includes(kw)) return r;
        } else {
          if (
            el.classList.contains('tab-btn') ||
            el.classList.contains('month-tab') ||
            el.classList.contains('report-card') ||
            el.classList.contains('filter-chip') ||
            el.classList.contains('status-filter-btn')
          ) return null;
          if (
            (text === kw || (kw.length >= 6 && text.includes(kw))) &&
            (r.screen !== currentScreenId || r.module || r.action)
          ) {
            return r;
          }
        }
      }
    }
    return null;
  }

  document.addEventListener(
    'click',
    function (e) {
      const target = e.target.closest('a, button');
      if (!target) return;
      if (target.closest('#simas-bridge-sync-pill, #simas-pipeline-import-box, #simas-erkas-add-modal, #simas-bku-modal, #simas-kkg-modal, #simas-print-overlay, #amprah-print-modal, #erkasSetNav, #erkasSetContent')) return;
      if (target.classList.contains('amprah-local-btn')) return;

      const txt = getCleanText(target);

      // 1. Cek aksi interaktif e-RKAS, KKG/KKKS, Surat Menyurat & Daftar Belanja terlebih dahulu
      if (
        handleErkasInteractiveAction(target, txt) ||
        handleKkgInteractiveAction(target, txt) ||
        handleSuratInteractiveAction(target, txt) ||
        handleBelanjaInteractiveAction(target, txt)
      ) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      // 2. Biarkan tombol print asli bekerja di layar cetak
      if (
        (currentScreenId.includes('cetak') || currentScreenId.includes('preview')) &&
        (txt === 'cetak' || txt.includes('cetak sekarang') || txt.includes('print'))
      ) {
        return;
      }

      // 3. Cek rute navigasi antar-layar
      const route = findRoute(target);
      if (!route) return;

      if (
        currentModuleId === 'daftar-belanja' &&
        currentScreenId === 'daftar_belanja' &&
        (txt === 'batal' || txt === 'kembali')
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      if (route.action === 'OPEN_GLOBAL_SETTINGS') {
        postToShell({ type: 'OPEN_GLOBAL_SETTINGS', fromModule: currentModuleId });
      } else if (route.action === 'NAVIGATE_HOME') {
        postToShell({ type: 'NAVIGATE_HOME' });
      } else {
        postToShell({
          type: 'NAVIGATE_SCREEN',
          moduleId: route.module || currentModuleId,
          screenId: route.screen
        });
      }
    },
    true
  );

  // =========================================================================
  // LIVE SYNC ENGINE: Pengaturan Terpusat -> Seluruh 44 Layar Modul
  // =========================================================================
  const originalTextMap = new WeakMap();

  function applyTextSync(state) {
    if (!state || !state.school || !state.officials) return;
    const s = state.school;
    const o = state.officials;
    const schoolUpper = (s.namaSekolah || 'NAMA SEKOLAH').toUpperCase();
    const schoolTitle = s.namaSekolah || 'Nama Sekolah';
    const shortCode = s.singkatan || 'SEKOLAH';

    const replacements = [
      [/SMP NEGERI 1 NUSANTARA/g, schoolUpper],
      [/SMPN 1 Nusantara/gi, schoolTitle],
      [/SMPN 1/g, schoolTitle],
      [/SMPN1/g, shortCode],
      [/SDN 01 HARAPAN BANGSA/g, schoolUpper],
      [/SDN 01 Harapan Bangsa/gi, schoolTitle],
      [/SD Negeri 01 Harapan/gi, schoolTitle],
      [/SDN 01 MERDEKA/g, schoolUpper],
      [/SDN 01 Merdeka/gi, schoolTitle],
      [/SDN 01 Jakarta Pusat/gi, schoolTitle],
      [/SDN 039 TAMBUSAI UTARA/g, schoolUpper],
      [/SDN 039 Tambusai Utara/gi, schoolTitle],
      [/SDN039TU/g, shortCode],
      [/PEMERINTAH KOTA NUSANTARA|PEMERINTAH KABUPATEN SIDOARJO|PEMERINTAH KOTA BANDUNG|PEMERINTAH KABUPATEN ROKAN HULU/gi, s.kopBaris1 || 'PEMERINTAH KABUPATEN / KOTA'],
      [/DINAS PENDIDIKAN DAN KEBUDAYAAN|DINAS PENDIDIKAN PEMUDA DAN OLAHRAGA/gi, s.kopBaris2 || 'DINAS PENDIDIKAN'],
      [/SMP Negeri 1 Sidoarjo/gi, schoolTitle],
      [/Dinas Pendidikan Kota Bandung/gi, s.dinas || 'Dinas Pendidikan'],
      [/20104512|20100123|20104567|20245678|10495762/g, s.npsn || '-'],
      [/Drs\.\s*Budi Santoso,\s*M\.Pd\.|Drs\.\s*H\.\s*Ahmad Fauzi,\s*M\.Pd\.|Drs\.\s*Hendra Wijaya|H\.\s*Sudirman,\s*S\.Pd\.?/g, o.kepalaSekolah || 'Kepala Sekolah'],
      [/19680514\s*199303\s*1\s*004|19680512\s*199412\s*1\s*003|19720514\s*199803\s*1\s*004|19750412\s*200003\s*1\s*004|19680512\s*199403\s*1\s*007|19720415\s*199802\s*1\s*003/g, o.nipKepsek || '-'],
      [/Siti Rahmawati,\s*S\.Pd\.?|Siti Rahmawati|Siti Aminah,\s*S\.Pd\.?/g, o.bendahara || 'Bendahara BOSP'],
      [/19841122\s*201001\s*2\s*015|19840817\s*201001\s*2\s*012|19840512\s*201001\s*2\s*014|19840812\s*201001\s*2\s*015/g, o.nipBendahara || '-']
    ];

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest('#simas-bridge-sync-pill, #simas-pipeline-import-box, #simas-erkas-add-modal')) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.trim().length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    nodes.forEach((node) => {
      if (!originalTextMap.has(node)) originalTextMap.set(node, node.nodeValue);
      const orig = originalTextMap.get(node);
      let updated = orig;
      for (const [rx, val] of replacements) updated = updated.replace(rx, val);
      if (updated !== node.nodeValue) node.nodeValue = updated;
    });
  }

  function applyFormInputSync(state) {
    if (!state) return;
    const s = state.school || {};
    const o = state.officials || {};
    const b = state.budget || {};
    const n = state.numbering || {};
    const totalPagu =
      (Number(b.paguReguler) || 0) +
      (Number(b.paguKinerja) || 0) +
      (Number(b.paguDaerah) || 0) +
      (Number(b.silpa) || 0);

    const fieldMatchers = [
      { keys: ['nama sekolah'], val: s.namaSekolah },
      { keys: ['singkatan'], val: s.singkatan },
      { keys: ['npsn'], val: s.npsn },
      { keys: ['kop instansi', 'baris 1'], val: s.kopBaris1 },
      { keys: ['kop dinas', 'baris 2'], val: s.kopBaris2 },
      { keys: ['dinas'], val: s.dinas },
      { keys: ['alamat sekolah', 'alamat lengkap'], val: s.alamat },
      { keys: ['nama kepala sekolah', 'kepala sekolah'], val: o.kepalaSekolah },
      { keys: ['nip kepala sekolah'], val: o.nipKepsek },
      { keys: ['nama bendahara', 'bendahara'], val: o.bendahara },
      { keys: ['nip bendahara'], val: o.nipBendahara },
      { keys: ['ketua komite'], val: o.ketuaKomite },
      { keys: ['pagu bosp'], val: 'Rp ' + Math.round(totalPagu).toLocaleString('id-ID') },
      { keys: ['pola nomor kwitansi', 'bpu'], val: n.polaKwitansi },
      { keys: ['url frontend', 'qr verifikasi'], val: n.urlQrVerifikasi }
    ];

    document.querySelectorAll('label').forEach((lbl) => {
      if (lbl.closest('#simas-erkas-add-modal')) return;
      const lblText = normalize(lbl.textContent);
      const container = lbl.parentElement;
      if (!container) return;
      const input =
        (lbl.htmlFor && document.getElementById(lbl.htmlFor)) ||
        container.querySelector('input:not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea');
      if (!input) return;

      if (lblText === 'tahun') { input.value = b.tahunAnggaran || '2026'; return; }
      if (lblText === 'nip' && currentModuleId === 'generator-pbd') { input.value = o.nipKepsek || ''; return; }

      for (const fm of fieldMatchers) {
        if (fm.val && fm.keys.some((k) => lblText.includes(k))) {
          input.value = fm.val;
          break;
        }
      }
    });
  }

  function applyThemeMode(state) {
    const mode = state && state.appearance ? state.appearance.themeMode : 'module';
    const existing = document.getElementById('simas-unified-theme');
    if (mode !== 'unified') {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    const style = document.createElement('style');
    style.id = 'simas-unified-theme';
    style.textContent = `
      body { font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif !important; background-color: #f4f7fb !important; }
      h1, h2, h3, .font-headline, .font-serif { font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif !important; }
      .bg-\\[\\#F5F1E8\\], .bg-\\[\\#FFFDF8\\], .bg-surface { background-color: #f4f7fb !important; }
      .bg-\\[\\#003441\\], .bg-primary { background-color: #0b1c36 !important; }
      .bg-\\[\\#0f4c5c\\], .bg-primary-container { background-color: #1d4ed8 !important; }
      .text-\\[\\#003441\\], .text-primary { color: #1e3a8a !important; }
      .border-\\[\\#003441\\], .border-primary { border-color: #1d4ed8 !important; }
    `;
    document.head.appendChild(style);
  }

  function renderSyncPill(state) {
    const isSettingsScreen =
      currentScreenId.includes('pengaturan') || currentScreenId.includes('identitas_sekolah');
    const existing = document.getElementById('simas-bridge-sync-pill');
    if (!isSettingsScreen || !(state && state.appearance && state.appearance.showSyncBanner)) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;

    const pill = document.createElement('div');
    pill.id = 'simas-bridge-sync-pill';
    pill.style.cssText =
      'position:fixed;bottom:16px;right:16px;z-index:9999;background:#0b1c36;color:#fff;padding:9px 14px;border-radius:12px;font-family:"Plus Jakarta Sans",sans-serif;font-size:12px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 28px rgba(11,28,54,.28);border:1px solid rgba(147,197,253,.35);';
    pill.innerHTML = `
      <span style="width:8px;height:8px;border-radius:999px;background:#22c55e;display:inline-block;flex-shrink:0"></span>
      <span>Tersinkronisasi dengan <strong>Pengaturan Terpusat SIMAS</strong></span>
      <button type="button" id="simasOpenGlobalBtn" style="background:#2563eb;color:#fff;border:none;border-radius:7px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;">Edit Pusat</button>
    `;
    document.body.appendChild(pill);
    pill.querySelector('#simasOpenGlobalBtn').addEventListener('click', () => {
      postToShell({ type: 'OPEN_GLOBAL_SETTINGS', fromModule: currentModuleId });
    });
  }

  function renderImportedPipelineItems(items) {
    if (!items || !items.length) return;
    let box = document.getElementById('simas-pipeline-import-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'simas-pipeline-import-box';
      box.style.cssText =
        'margin:16px 20px;padding:14px 16px;border-radius:12px;background:#f0fdf4;border:1px solid #86efac;font-family:"Plus Jakarta Sans",Inter,sans-serif;color:#14532d;box-shadow:0 4px 12px rgba(22,163,74,.08);';
      const targetContainer = document.querySelector('main') || document.body;
      targetContainer.insertBefore(box, targetContainer.firstChild);
    }

    const rows = items
      .map(
        (it) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px;background:#ffffff;border:1px solid #bbf7d0;border-radius:8px;margin-top:8px;font-size:12.5px;">
        <div>
          <div style="font-weight:700;color:#0f172a">${escapeHtml(it.title)}</div>
          <div style="font-size:11.5px;color:#475569">${escapeHtml(it.code)} • ${escapeHtml(it.qty)} • Dikirim ${escapeHtml(it.createdAt)}</div>
        </div>
        <div style="font-weight:800;color:#15803d;white-space:nowrap">${formatRupiah(it.amount)}</div>
      </div>`
      )
      .join('');

    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="font-weight:800;font-size:13px;">✓ Data Terimpor dari Modul Terintegrasi (${items.length} item)</div>
        <button type="button" id="simasCloseImportBox" style="background:#dcfce7;border:1px solid #86efac;color:#166534;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">Sembunyikan</button>
      </div>
      ${rows}
    `;
    box.querySelector('#simasCloseImportBox').addEventListener('click', () => box.remove());
  }

  function applyKopElementsSync(state) {
    if (!state || !state.school) return;
    const s = state.school;
    const l1 = (s.kopBaris1 || 'PEMERINTAH KABUPATEN / KOTA').toUpperCase();
    const l2 = (s.kopBaris2 || 'DINAS PENDIDIKAN').toUpperCase();
    const l3 = (s.namaSekolah || 'NAMA SEKOLAH').toUpperCase();
    const addrParts = [];
    if (s.alamat) addrParts.push(s.alamat);
    if (s.npsn) addrParts.push('NPSN: ' + s.npsn);
    if (s.email) addrParts.push('Email: ' + s.email);
    const l4 = addrParts.join(' • ') || 'Alamat Sekolah (atur di Pengaturan Global)';
    document.querySelectorAll('[data-simas-kop="l1"]').forEach((el) => { el.textContent = l1; });
    document.querySelectorAll('[data-simas-kop="l2"]').forEach((el) => { el.textContent = l2; });
    document.querySelectorAll('[data-simas-kop="l3"]').forEach((el) => { el.textContent = l3; });
    document.querySelectorAll('[data-simas-kop="l4"]').forEach((el) => { el.textContent = l4; });
  }

  function applyLogoSync(state) {
    let logoUrl = (state && state.school && state.school.logoDataUrl) || '';
    if (!logoUrl) {
      try { logoUrl = localStorage.getItem('simas_school_logo_fallback_v1') || ''; } catch { /* ignore */ }
    }
    if (!logoUrl) return;
    const kwLogo = document.getElementById('kwitansi-kop-logo');
    if (kwLogo) kwLogo.src = logoUrl;
    const setLogo = document.getElementById('logoPreview');
    if (setLogo) setLogo.src = logoUrl;
    document.querySelectorAll('[data-simas-logo], #berandaSchoolLogo, aside img[alt*="Logo" i]').forEach((img) => {
      if (img && img.tagName === 'IMG') img.src = logoUrl;
    });
  }

  let activeHomeSumberTab = 'reguler';

  function fmtRpSpace(num) {
    const n = Math.round(Number(num) || 0);
    return (n < 0 ? '-Rp ' : 'Rp ') + Math.abs(n).toLocaleString('id-ID');
  }
  function fmtRpTight(num) {
    const n = Math.round(Number(num) || 0);
    return (n < 0 ? '-Rp' : 'Rp') + Math.abs(n).toLocaleString('id-ID');
  }
  function parseRpCell(str) {
    return Number(String(str || '').replace(/[^\d]/g, '')) || 0;
  }

  function applyBudgetSync(state) {
    if (!state || !state.budget) return;
    const b = state.budget;
    const tahunNum = parseInt(b.tahunAnggaran, 10) || 2026;
    const tahun = String(tahunNum);
    const paguReguler = Number(b.paguReguler) || 0;
    const paguKinerja = Number(b.paguKinerja) || 0;
    const paguDaerah = Number(b.paguDaerah) || 0;
    const silpa = Number(b.silpa) || 0;
    const totalPagu = paguReguler + paguKinerja + paguDaerah + silpa;

    // 1. e-RKAS -> 1. Penganggaran Home
    if (currentModuleId === 'e-rkas' && currentScreenId === '1._penganggaran_home') {
      const tabBtns = document.querySelectorAll('.tab-btn');
      tabBtns.forEach((btn) => {
        if (!btn.dataset.simasBudgetBound) {
          btn.dataset.simasBudgetBound = '1';
          btn.addEventListener('click', () => {
            activeHomeSumberTab = btn.getAttribute('data-tab') || 'reguler';
            applyBudgetSync(latestSyncedState);
          });
        }
      });

      const tabLabel =
        activeHomeSumberTab === 'kinerja'
          ? 'BOSP Kinerja'
          : activeHomeSumberTab === 'lainnya'
            ? 'BOSP Daerah & SiLPA'
            : 'BOSP Reguler';
      const activePagu =
        activeHomeSumberTab === 'kinerja'
          ? paguKinerja
          : activeHomeSumberTab === 'lainnya'
            ? paguDaerah + silpa
            : paguReguler;

      const cards = document.querySelectorAll('main .grid > div');
      if (cards.length >= 4) {
        // Card 1: Kertas Kerja Aktif (Draf)
        const c1 = cards[0];
        const c1Ta = c1.querySelector('.font-caption');
        const c1Title = c1.querySelector('h3');
        const c1Pagu = c1.querySelector('p span.tabular-nums');
        if (c1Ta) c1Ta.textContent = `TA ${tahun}`;
        if (c1Title) c1Title.textContent = `Kertas Kerja ${tabLabel} ${tahun}`;
        if (c1Pagu) c1Pagu.textContent = fmtRpSpace(activePagu);

        // Card 2: Tahun sebelumnya (T-1)
        const c2 = cards[1];
        const c2Ta = c2.querySelector('.font-caption');
        const c2Title = c2.querySelector('h3');
        if (c2Ta) c2Ta.textContent = `TA ${tahunNum - 1}`;
        if (c2Title) c2Title.textContent = `RKAS ${tabLabel} ${tahunNum - 1}`;

        // Card 3: 2 Tahun sebelumnya (T-2)
        const c3 = cards[2];
        const c3Ta = c3.querySelector('.font-caption');
        const c3Title = c3.querySelector('h3');
        if (c3Ta) c3Ta.textContent = `TA ${tahunNum - 2}`;
        if (c3Title) c3Title.textContent = `RKAS ${tabLabel} ${tahunNum - 2}`;

        // Card 4: Tahun berikutnya (T+1)
        const c4 = cards[3];
        const c4Ta = c4.querySelector('.font-caption');
        const c4Title = c4.querySelector('h3');
        if (c4Ta) c4Ta.textContent = `TA ${tahunNum + 1}`;
        if (c4Title) c4Title.textContent = `Kertas Kerja ${tabLabel} ${tahunNum + 1}`;
      }
      const notifMsg = document.querySelector('#floating-notif p.mt-0\\.5');
      if (notifMsg) notifMsg.textContent = `Kertas Kerja BOSP Reguler ${tahunNum + 1} sudah bisa diisi!`;
      return;
    }

    // 2. e-RKAS -> 2. Menyusun Kertas Kerja
    if (currentModuleId === 'e-rkas' && currentScreenId === '2._menyusun_kertas_kerja') {
      const h2 = Array.from(document.querySelectorAll('section h2')).find((el) =>
        el.textContent.toLowerCase().includes('pagu anggaran')
      );
      if (h2) h2.textContent = `Pagu Anggaran BOSP Reguler ${tahun}`;

      const tbody = document.getElementById('kertas-kerja-body');
      let sudahDianggarkan = 0;
      if (tbody) {
        tbody.querySelectorAll('tr').forEach((tr) => {
          const totalCell = tr.cells && tr.cells[8];
          if (totalCell) sudahDianggarkan += parseRpCell(totalCell.textContent);
        });
      }
      const sisaPagu = paguReguler - sudahDianggarkan;

      const summaryCards = h2 ? h2.closest('section').querySelectorAll('.grid > div') : [];
      if (summaryCards.length >= 3) {
        const elPagu = summaryCards[0].querySelector('.tabular-nums');
        const elSudah = summaryCards[1].querySelector('.tabular-nums');
        const elBelum = summaryCards[2].querySelector('.tabular-nums span') || summaryCards[2].querySelector('.tabular-nums');
        const elBelumLbl = summaryCards[2].querySelector('.font-label-md');
        if (elPagu) elPagu.textContent = fmtRpTight(paguReguler);
        if (elSudah) elSudah.textContent = fmtRpTight(sudahDianggarkan);
        if (elBelum) elBelum.textContent = fmtRpTight(sisaPagu);
        if (elBelumLbl) {
          elBelumLbl.textContent = sisaPagu < 0 ? 'Melebihi Pagu' : sisaPagu === 0 ? 'Pagu Terpenuhi' : 'Belum Dianggarkan';
        }
      }
      return;
    }

    // 3. e-RKAS -> 3. Review & Grafik Proporsi
    if (currentModuleId === 'e-rkas' && currentScreenId === '3._review_grafik_proporsi') {
      const honorVal = Math.round(paguReguler * 0.284);
      const honorMax = Math.round(paguReguler * 0.5);
      const bukuVal = Math.round(paguReguler * 0.128);
      const opVal = Math.round(paguReguler * 0.65);
      const alatVal = Math.round(paguReguler * 0.222);
      const asetVal = Math.max(0, paguReguler - opVal - alatVal);

      document.querySelectorAll('.font-label-md, .font-caption').forEach((lbl) => {
        const t = normalize(lbl.textContent);
        const box = lbl.closest('div');
        const parentBox = box && box.parentElement;
        if (t === 'total pagu bosp reguler' && box) {
          const val = box.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(paguReguler);
        } else if (t === 'sudah dianggarkan' && parentBox) {
          const val = parentBox.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(paguReguler);
        } else if (t === 'total belanja honor' && box) {
          const val = box.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(honorVal);
        } else if (t === 'batas maksimal (50%)' && box) {
          const val = box.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(honorMax);
        } else if (t === 'total anggaran buku' && box) {
          const val = box.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(bukuVal);
        } else if (t === 'dari total pagu' && box) {
          const val = box.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(paguReguler);
        }
      });

      // Selaraskan 3 nominal jenis belanja & total tabel bawah
      document.querySelectorAll('td, div, span').forEach((el) => {
        if (el.children.length > 0) return;
        const txt = el.textContent.trim();
        if (txt === 'Rp 450.000.000') el.textContent = fmtRpSpace(paguReguler);
        else if (txt === 'Rp 292.500.000') el.textContent = fmtRpSpace(opVal);
        else if (txt === 'Rp 99.900.000') el.textContent = fmtRpSpace(alatVal);
        else if (txt === 'Rp 57.600.000') el.textContent = fmtRpSpace(asetVal);
      });
      return;
    }

    // 4. e-RKAS -> 4. Editor Pergeseran & Perubahan
    if (currentModuleId === 'e-rkas' && currentScreenId === '4._editor_pergeseran_perubahan') {
      document.querySelectorAll('span').forEach((el) => {
        const t = normalize(el.textContent);
        if (t === 'total anggaran dana operasional') {
          const val = el.parentElement && el.parentElement.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpTight(paguReguler);
        } else if (t.startsWith('sumber dana: bos reguler')) {
          el.textContent = `Sumber Dana: BOS Reguler ${tahun}`;
        } else if (t === 'rkas 2025') {
          el.textContent = `RKAS ${tahun}`;
        }
      });
      return;
    }

    // 5. e-RKAS -> 5. Penatausahaan BKU
    if (currentModuleId === 'e-rkas' && currentScreenId === '5._penatausahaan_bku') {
      document.querySelectorAll('span, h2, p').forEach((el) => {
        if (el.children.length > 0) return;
        const t = el.textContent.trim();
        if (t.startsWith('SiLPA Awal Tahun')) {
          el.textContent = `SiLPA Awal Tahun ${tahun}`;
          const val = el.parentElement && el.parentElement.querySelector('.tabular-nums');
          if (val) val.textContent = fmtRpSpace(silpa);
        } else if (t.startsWith('Status BKU Tahun')) {
          el.textContent = `Status BKU Tahun ${tahun}`;
        } else if (t.startsWith('BOSP Reguler 202')) {
          el.textContent = `BOSP Reguler ${tahun}`;
        }
      });
      return;
    }

    // 5b. e-RKAS -> 6. Lembar BKU Bulanan (tampilkan bulan yang dipilih dari Penatausahaan + Tahun aktif)
    if (currentModuleId === 'e-rkas' && currentScreenId === '6._lembar_bku_bulanan') {
      applyBkuActiveMonth(tahun);
      return;
    }

    // 6. Generator PBD -> 5. Kertas Kerja Pra-ARKAS
    if (currentModuleId === 'generator-pbd' && currentScreenId === '5._kertas_kerja_pra_arkas') {
      const paguRef = totalPagu > 0 ? totalPagu : paguReguler;
      if (typeof window.__syncPraArkasPagu === 'function') {
        window.__syncPraArkasPagu(paguRef);
        return;
      }
      let totalRancangan = 0;
      document.querySelectorAll('table tbody tr').forEach((tr) => {
        const lastTd = tr.cells && tr.cells[tr.cells.length - 1];
        if (lastTd) totalRancangan += parseRpCell(lastTd.textContent);
      });
      if (!totalRancangan) totalRancangan = 142500000;
      const sisa = paguRef - totalRancangan;
      const pct = paguRef > 0 ? Math.min(999, (totalRancangan / paguRef) * 100) : 0;

      document.querySelectorAll('section span').forEach((el) => {
        const t = normalize(el.textContent);
        if (t === 'pagu bosp' && el.parentElement) {
          const val = el.parentElement.querySelector('span:last-child');
          if (val) val.textContent = fmtRpSpace(paguRef);
        } else if (t === 'total rancangan' && el.parentElement) {
          const val = el.parentElement.querySelector('span:last-child');
          if (val) val.textContent = fmtRpSpace(totalRancangan);
        } else if (t.includes('% terpakai')) {
          el.textContent = `${pct.toFixed(1).replace('.', ',')}% Terpakai`;
          el.style.color = sisa < 0 ? '#dc2626' : '#16A34A';
        }
      });

      const badge = Array.from(document.querySelectorAll('section div')).find((d) =>
        d.textContent.includes('Dalam Batas Pagu') || d.textContent.includes('Melebihi Pagu')
      );
      if (badge) {
        const icon = badge.querySelector('.material-symbols-outlined');
        badge.style.backgroundColor = sisa < 0 ? '#FEE2E2' : '#DCFCE7';
        badge.style.color = sisa < 0 ? '#991B1B' : '#166534';
        if (icon) {
          icon.textContent = sisa < 0 ? 'warning' : 'check_circle';
          icon.style.color = sisa < 0 ? '#DC2626' : '#16A34A';
        }
        const textNode = Array.from(badge.childNodes).find((n) => n.nodeType === 3 && n.nodeValue.trim());
        const statusMsg = sisa < 0
          ? ` Melebihi Pagu (Selisih ${fmtRpSpace(Math.abs(sisa))})`
          : ` Dalam Batas Pagu (Sisa ${fmtRpSpace(sisa)})`;
        if (textNode) textNode.nodeValue = statusMsg;
      }

      const bar = document.querySelector('section .h-full.rounded-full');
      if (bar) {
        bar.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;
        bar.style.backgroundColor = sisa < 0 ? '#DC2626' : '#16A34A';
      }
    }
  }

  window.addEventListener('message', function (event) {
    const data = event && event.data;
    if (!data || data.source !== 'SIMAS_SHELL') return;

    if (data.type === 'PRINT_SCREEN') {
      if (typeof window.__openAmprahPrintModal === 'function') {
        window.__openAmprahPrintModal('__form__');
      } else if (currentModuleId === 'e-rkas') {
        const h1 = document.querySelector('main h1') || document.querySelector('h1');
        openOfficialPrintPreview((h1 && h1.textContent.trim()) || 'Dokumen e-RKAS Sekolah');
      } else {
        window.print();
      }
    } else if (data.type === 'SYNC_STATE' && data.state) {
      latestSyncedState = data.state;
      applyTextSync(data.state);
      applyKopElementsSync(data.state);
      applyFormInputSync(data.state);
      applyBudgetSync(data.state);
      applyLogoSync(data.state);
      applyThemeMode(data.state);
      renderSyncPill(data.state);
    } else if (data.type === 'INJECT_PIPELINE_ITEMS') {
      renderImportedPipelineItems(data.items || []);
    }
  });

  function applyBkuActiveMonth(tahunOverride) {
    if (currentModuleId !== 'e-rkas' || currentScreenId !== '6._lembar_bku_bulanan') return;
    const tahun =
      tahunOverride ||
      (latestSyncedState && latestSyncedState.budget && String(latestSyncedState.budget.tahunAnggaran)) ||
      '2026';
    let info = { month: 'Juni', status: 'BKU Aktif', saldo: '' };
    try {
      const raw = sessionStorage.getItem('simas_bku_active_month_v1');
      if (raw) info = Object.assign(info, JSON.parse(raw));
    } catch {}

    const h1 = document.querySelector('main h1');
    if (h1) h1.textContent = `Lembar BKU Bulanan — ${info.month} ${tahun}`;
    const crumbMonth = document.querySelector('main .font-caption span.text-text.font-medium');
    if (crumbMonth) crumbMonth.textContent = `${info.month} ${tahun}`;
    const statusBadge = h1 && h1.parentElement && h1.parentElement.querySelector('.font-badge');
    if (statusBadge && info.status) statusBadge.textContent = info.status;
    document.querySelectorAll('span').forEach((sp) => {
      if (sp.children.length === 0 && sp.textContent.trim().startsWith('BOSP Reguler 202')) {
        sp.textContent = `BOSP Reguler ${tahun}`;
      }
    });
    // Jadikan breadcrumb "Penatausahaan" bisa diklik untuk kembali ke daftar 12 bulan BKU
    const crumbWrap = document.querySelector('main .font-caption');
    if (crumbWrap && crumbWrap.firstElementChild && !crumbWrap.firstElementChild.dataset.bkuBackBound) {
      const backEl = crumbWrap.firstElementChild;
      backEl.dataset.bkuBackBound = '1';
      backEl.style.cursor = 'pointer';
      backEl.style.textDecoration = 'underline';
      backEl.title = 'Kembali ke Daftar 12 Bulan BKU';
      backEl.addEventListener('click', () => {
        postToShell({ type: 'NAVIGATE_SCREEN', moduleId: 'e-rkas', screenId: '5._penatausahaan_bku' });
      });
    }
  }

  // Otomatis hapus baris placeholder kosong [data-simas-empty] jika ada baris data baru masuk ke tbody
  try {
    const emptyBodies = document.querySelectorAll('tbody');
    emptyBodies.forEach((tb) => {
      if (!tb.querySelector('[data-simas-empty]')) return;
      const obs = new MutationObserver(() => {
        const realRows = tb.querySelectorAll('tr:not([data-simas-empty])');
        if (realRows.length > 0) {
          tb.querySelectorAll('[data-simas-empty]').forEach((n) => n.remove());
        }
      });
      obs.observe(tb, { childList: true });
    });
  } catch { /* ignore */ }

  hydrateAddedErkasRows();
  applySavedBkuTaxes();
  applyBkuActiveMonth();
  applyLogoSync(latestSyncedState);
  initDaftarBelanjaSuite();

  postToShell({
    type: 'SCREEN_READY',
    moduleId: currentModuleId,
    screenId: currentScreenId,
    title: document.title
  });
})();
