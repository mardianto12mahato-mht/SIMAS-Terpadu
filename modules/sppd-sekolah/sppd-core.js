/**
 * SIMAS Terpadu — Core Engine Modul SPPD Sekolah (Menu Utama ke-8)
 * Sinkron otomatis dengan Pengaturan Terpusat (Kop, Logo, Kepsek, Bendahara, Master SDM)
 * & mendukung simpan Cloud Google Sheets + lokal + Kirim Realisasi ke BKU e-RKAS.
 */
(function () {
  const RECORDS_KEY = 'simas_sppd_records_v1';
  const SETTINGS_KEY = 'simas_sppd_settings_v1';
  const ACTIVE_ID_KEY = 'simas_sppd_active_id_v1';
  const EDIT_ID_KEY = 'simas_sppd_edit_id_v1';

  const DEFAULT_SETTINGS = {
    kotaSurat: 'Tambusai Utara',
    polaST: '{NO}/ST/{SINGKATAN}/{BLN_RM}/{THN}',
    polaSPPD: '{NO}/SPPD/{SINGKATAN}/{BLN_RM}/{THN}',
    kodeRekeningBosp: '5.1.02.04.01.0003 — Belanja Perjalanan Dinas Biasa / Dalam Daerah',
    sumberDanaDefault: 'BOSP Reguler',
    tarifHarianDalamKec: 100000,
    tarifHarianDalamKab: 150000,
    tarifHarianLuarKab: 350000,
    tarifHarianLuarProv: 430000,
    tarifTransportLokal: 75000,
    tarifPenginapanDefault: 450000,
    logoKananDataUrl: ''
  };

  const DEFAULT_RECORDS = [
    {
      id: 'sppd-2026-001',
      nomorST: '001/ST/SDN039TU/III/2026',
      nomorSPPD: '001/SPPD/SDN039TU/III/2026',
      tglSurat: '2026-03-09',
      dasarSurat: 'Undangan Dinas Pendidikan Pemuda dan Olahraga Kab. Rokan Hulu No. 421/Disdikpora/III/2026',
      maksud: 'Menghadiri Rapat Koordinasi Pengelolaan & Pelaporan Dana BOSP Tahap I Tahun 2026',
      kategoriTujuan: 'dalam_kab',
      tempatBerangkat: 'SDN 039 Tambusai Utara',
      tempatTujuan: 'Kantor Disdikpora Kab. Rokan Hulu (Pasir Pengaraian)',
      tglBerangkat: '2026-03-10',
      tglKembali: '2026-03-11',
      lamaHari: 2,
      alatAngkut: 'Kendaraan Pribadi (Roda 4)',
      sumberDana: 'BOSP Reguler',
      kodeRekening: '5.1.02.04.01.0003 — Belanja Perjalanan Dinas Dalam Daerah',
      pegawai: {
        nama: 'Drs. H. Ahmad Fauzi, M.Pd.',
        nip: '19680514 199303 1 004',
        pangkatGol: 'Pembina / IV/a',
        jabatan: 'Kepala Sekolah'
      },
      pengikut: [
        { nama: 'Siti Rahmawati, S.Pd.', nip: '19841122 201001 2 015', pangkatGol: 'Penata Tk. I / III/d', jabatan: 'Bendahara BOSP' }
      ],
      biaya: {
        uangHarianTarif: 150000,
        uangHarianQty: 4, // 2 orang x 2 hari
        transport: 300000,
        penginapanMalam: 0,
        penginapanTarif: 0,
        representasi: 0
      },
      dprItems: [
        { uraian: 'BBM Kendaraan PP (Tambusai Utara – Pasir Pengaraian)', jumlah: 250000, ket: 'Tanpa struk SPBU resmi' },
        { uraian: 'Parkir & Retribusi Lokal di Lokasi Rapat', jumlah: 50000, ket: 'Pengeluaran riil lapangan' }
      ],
      status: 'Selesai / Lunas',
      bkuSent: false,
      dokumentasi: [],
      laporan: {
        hasil: '1. Penyelarasan jadwal pencairan dan pelaporan BKU BOSP Reguler Tahap I 2026.\n2. Penegasan kewajiban input NTPN pajak sebelum penutupan BKU bulanan.\n3. Pemutakhiran data Dapodik cut-off sebagai dasar perhitungan Pagu BOSP.',
        tindakLanjut: 'Segera melakukan rekonsiliasi BKU Maret 2026 bersama Bendahara dan Operator Sekolah serta melengkapi bukti pajak NTPN.',
        pejabatTujuan: 'Kabid Pembinaan SD Disdikpora Kab. Rokan Hulu'
      }
    },
    {
      id: 'sppd-2026-002',
      nomorST: '002/ST/SDN039TU/III/2026',
      nomorSPPD: '002/SPPD/SDN039TU/III/2026',
      tglSurat: '2026-03-17',
      dasarSurat: 'Surat Undangan Pengurus KKG Gugus III Kec. Tambusai Utara No. 08/KKG-G3/III/2026',
      maksud: 'Mengikuti Workshop Penyusunan Modul Ajar Deep Learning & Asesmen Kurikulum Merdeka',
      kategoriTujuan: 'dalam_kec',
      tempatBerangkat: 'SDN 039 Tambusai Utara',
      tempatTujuan: 'SDN 016 Tambusai Utara (Sekolah Inti Gugus III)',
      tglBerangkat: '2026-03-18',
      tglKembali: '2026-03-18',
      lamaHari: 1,
      alatAngkut: 'Kendaraan Pribadi (Roda 2)',
      sumberDana: 'BOSP Reguler',
      kodeRekening: '5.1.02.04.01.0003 — Belanja Perjalanan Dinas Dalam Daerah',
      pegawai: {
        nama: 'Rina Marlina, S.Pd.SD',
        nip: '19890715 201903 2 008',
        pangkatGol: 'PPPK / IX',
        jabatan: 'Guru Kelas IV'
      },
      pengikut: [
        { nama: 'Budi Santoso, S.Pd.', nip: '19860410 201407 1 002', pangkatGol: 'Penata / III/c', jabatan: 'Guru Kelas V' }
      ],
      biaya: {
        uangHarianTarif: 100000,
        uangHarianQty: 2,
        transport: 150000,
        penginapanMalam: 0,
        penginapanTarif: 0,
        representasi: 0
      },
      dprItems: [
        { uraian: 'Transportasi Lokal / BBM Sepeda Motor (2 Peserta PP)', jumlah: 150000, ket: 'Rp 75.000 x 2 orang' }
      ],
      status: 'Berjalan',
      bkuSent: false,
      dokumentasi: [],
      laporan: {
        hasil: '1. Tersusun contoh Modul Ajar & Rubrik Asesmen Formatif untuk Kelas IV dan V.\n2. Disepakati jadwal berbagi praktik baik antar sekolah anggota Gugus III.',
        tindakLanjut: 'Mendiseminasikan hasil workshop pada rapat dewan guru hari Sabtu di sekolah.',
        pejabatTujuan: 'Ketua KKG Gugus III Kec. Tambusai Utara'
      }
    },
    {
      id: 'sppd-2026-003',
      nomorST: '003/ST/SDN039TU/IV/2026',
      nomorSPPD: '003/SPPD/SDN039TU/IV/2026',
      tglSurat: '2026-04-06',
      dasarSurat: 'Surat Tugas Kepala Sekolah tentang Verifikasi & Sinkronisasi ANBK & Dapodik',
      maksud: 'Bimbingan Teknis Operator Sekolah & Sinkronisasi Rapor Pendidikan / ARKAS 4',
      kategoriTujuan: 'luar_kab',
      tempatBerangkat: 'SDN 039 Tambusai Utara',
      tempatTujuan: 'BGP Provinsi Riau — Pekanbaru',
      tglBerangkat: '2026-04-08',
      tglKembali: '2026-04-10',
      lamaHari: 3,
      alatAngkut: 'Angkutan Umum / Travel Antar Kabupaten',
      sumberDana: 'BOSP Reguler',
      kodeRekening: '5.1.02.04.01.0001 — Belanja Perjalanan Dinas Biasa',
      pegawai: {
        nama: 'Aqmar Pratama, S.Kom.',
        nip: '-',
        pangkatGol: 'Honorer / Operator',
        jabatan: 'Operator Sekolah / Tata Usaha'
      },
      pengikut: [],
      biaya: {
        uangHarianTarif: 350000,
        uangHarianQty: 3,
        transport: 400000,
        penginapanMalam: 2,
        penginapanTarif: 450000,
        representasi: 0
      },
      dprItems: [
        { uraian: 'Transportasi Lokal / Ojek dari Terminal ke Lokasi BGP PP', jumlah: 100000, ket: 'Tanpa bukti struk cetak' }
      ],
      status: 'Draf',
      bkuSent: false,
      dokumentasi: [],
      laporan: {
        hasil: 'Persiapan pelaksanaan bimbingan teknis sinkronisasi Dapodik, Rapor Pendidikan, dan e-RKAS.',
        tindakLanjut: 'Memperbarui data sarpras dan PTK pasca Bimtek.',
        pejabatTujuan: 'Panitia Bimtek BGP Provinsi Riau'
      }
    }
  ];

  const DEFAULT_GLOBAL = {
    school: {
      namaSekolah: 'SDN 039 Tambusai Utara',
      singkatan: 'SDN039TU',
      npsn: '10495762',
      dinas: 'Dinas Pendidikan Pemuda dan Olahraga Kab. Rokan Hulu',
      kopBaris1: 'PEMERINTAH KABUPATEN ROKAN HULU',
      kopBaris2: 'DINAS PENDIDIKAN PEMUDA DAN OLAHRAGA',
      alamat: 'Desa Mahato, Kec. Tambusai Utara, Kab. Rokan Hulu, Riau 28558',
      email: 'sdn039tambusaiutara@sekolah.id',
      telepon: '(0762) 91234',
      logoDataUrl: ''
    },
    officials: {
      kepalaSekolah: 'Drs. H. Ahmad Fauzi, M.Pd.',
      nipKepsek: '19680514 199303 1 004',
      bendahara: 'Siti Rahmawati, S.Pd.',
      nipBendahara: '19841122 201001 2 015',
      pengurusBarang: 'Budi Santoso, S.Pd.',
      ketuaKomite: 'H. Syamsul Bahri',
      operatorTu: 'Aqmar Pratama, S.Kom.'
    },
    budget: { tahunAnggaran: '2026' },
    employees: [
      { id: 'emp-1', nama: 'Drs. H. Ahmad Fauzi, M.Pd.', nip: '19680514 199303 1 004', jabatan: 'Kepala Sekolah', status: 'PNS', golongan: 'IV/a' },
      { id: 'emp-2', nama: 'Siti Rahmawati, S.Pd.', nip: '19841122 201001 2 015', jabatan: 'Bendahara BOSP / Guru Kelas VI', status: 'PNS', golongan: 'III/d' },
      { id: 'emp-3', nama: 'Budi Santoso, S.Pd.', nip: '19860410 201407 1 002', jabatan: 'Pengurus Barang / Guru Kelas V', status: 'PNS', golongan: 'III/c' },
      { id: 'emp-4', nama: 'Rina Marlina, S.Pd.SD', nip: '19890715 201903 2 008', jabatan: 'Guru Kelas IV', status: 'PPPK', golongan: 'IX' },
      { id: 'emp-5', nama: 'Aqmar Pratama, S.Kom.', nip: '-', jabatan: 'Operator Sekolah / Tata Usaha', status: 'Honorer', golongan: '-' }
    ]
  };

  let globalState = JSON.parse(JSON.stringify(DEFAULT_GLOBAL));
  const stateListeners = [];

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRupiah(n) {
    return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  }

  function terbilangCore(n) {
    const angka = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n < 12) return angka[n];
    if (n < 20) return terbilangCore(n - 10) + ' Belas';
    if (n < 100) return terbilangCore(Math.floor(n / 10)) + ' Puluh' + (n % 10 ? ' ' + terbilangCore(n % 10) : '');
    if (n < 200) return 'Seratus' + (n - 100 ? ' ' + terbilangCore(n - 100) : '');
    if (n < 1000) return terbilangCore(Math.floor(n / 100)) + ' Ratus' + (n % 100 ? ' ' + terbilangCore(n % 100) : '');
    if (n < 2000) return 'Seribu' + (n - 1000 ? ' ' + terbilangCore(n - 1000) : '');
    if (n < 1000000) return terbilangCore(Math.floor(n / 1000)) + ' Ribu' + (n % 1000 ? ' ' + terbilangCore(n % 1000) : '');
    if (n < 1000000000) return terbilangCore(Math.floor(n / 1000000)) + ' Juta' + (n % 1000000 ? ' ' + terbilangCore(n % 1000000) : '');
    return terbilangCore(Math.floor(n / 1000000000)) + ' Miliar' + (n % 1000000000 ? ' ' + terbilangCore(n % 1000000000) : '');
  }

  function terbilangRupiah(n) {
    const val = Math.round(Number(n) || 0);
    if (val <= 0) return 'Nol Rupiah';
    return terbilangCore(val).replace(/\s+/g, ' ').trim() + ' Rupiah';
  }

  const BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  function formatTglIndo(iso) {
    if (!iso) return '-';
    const parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    const y = Number(parts[0]), m = Number(parts[1]) - 1, d = Number(parts[2]);
    if (isNaN(y) || m < 0 || m > 11 || isNaN(d)) return iso;
    return `${d} ${BULAN_ID[m]} ${y}`;
  }

  function formatHariTglIndo(iso) {
    if (!iso) return '-';
    const dt = new Date(iso + 'T00:00:00');
    if (isNaN(dt.getTime())) return formatTglIndo(iso);
    return `${HARI_ID[dt.getDay()]}, ${formatTglIndo(iso)}`;
  }

  function hitungLamaHari(tgl1, tgl2) {
    if (!tgl1 || !tgl2) return 1;
    const a = new Date(tgl1 + 'T00:00:00');
    const b = new Date(tgl2 + 'T00:00:00');
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return 1;
    const diff = Math.round((b - a) / 86400000) + 1;
    return Math.max(1, diff);
  }

  function calcTotalBiaya(rec) {
    const b = (rec && rec.biaya) || {};
    const harian = (Number(b.uangHarianTarif) || 0) * (Number(b.uangHarianQty) || 0);
    const transport = Number(b.transport) || 0;
    const penginapan = (Number(b.penginapanMalam) || 0) * (Number(b.penginapanTarif) || 0);
    const rep = Number(b.representasi) || 0;
    return {
      harian,
      transport,
      penginapan,
      representasi: rep,
      total: harian + transport + penginapan + rep
    };
  }

  function calcTotalDpr(rec) {
    const list = (rec && Array.isArray(rec.dprItems)) ? rec.dprItems : [];
    return list.reduce((sum, it) => sum + (Number(it.jumlah) || 0), 0);
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw)) : Object.assign({}, DEFAULT_SETTINGS);
    } catch {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(RECORDS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_RECORDS));
  }

  function syncToCloud() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        source: 'SIMAS_MODULE_BRIDGE',
        type: 'SAVE_GLOBAL_SECTION',
        section: 'sppd',
        patch: {
          records: loadRecords(),
          settings: loadSettings()
        }
      }, '*');
    }
  }

  function saveRecords(records, pushCloud = true) {
    try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); } catch {}
    if (pushCloud) syncToCloud();
  }

  function saveSettings(settings, pushCloud = true) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
    if (pushCloud) syncToCloud();
  }

  function getActiveId() {
    try { return sessionStorage.getItem(ACTIVE_ID_KEY) || ''; } catch { return ''; }
  }
  function setActiveId(id) {
    try { sessionStorage.setItem(ACTIVE_ID_KEY, id || ''); } catch {}
  }
  function getEditId() {
    try { return sessionStorage.getItem(EDIT_ID_KEY) || ''; } catch { return ''; }
  }
  function setEditId(id) {
    try {
      if (id) sessionStorage.setItem(EDIT_ID_KEY, id);
      else sessionStorage.removeItem(EDIT_ID_KEY);
    } catch {}
  }

  function getActiveRecord() {
    const list = loadRecords();
    const id = getActiveId();
    return list.find((r) => r.id === id) || list[0] || null;
  }

  function formatPattern(pattern, seqNum, dateIso) {
    const s = globalState.school || DEFAULT_GLOBAL.school;
    const dt = dateIso ? new Date(dateIso + 'T00:00:00') : new Date();
    const mIdx = isNaN(dt.getTime()) ? new Date().getMonth() : dt.getMonth();
    const yr = isNaN(dt.getTime()) ? (globalState.budget && globalState.budget.tahunAnggaran) || '2026' : String(dt.getFullYear());
    return String(pattern || '{NO}/SPPD/{SINGKATAN}/{BLN_RM}/{THN}')
      .replace(/\{NO\}/g, String(seqNum).padStart(3, '0'))
      .replace(/\{SINGKATAN\}/g, s.singkatan || 'SEKOLAH')
      .replace(/\{BLN_RM\}/g, ROMAWI[mIdx] || 'I')
      .replace(/\{THN\}/g, yr);
  }

  function navigateScreen(screenId) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        source: 'SIMAS_MODULE_BRIDGE',
        type: 'NAVIGATE_SCREEN',
        moduleId: 'sppd-sekolah',
        screenId: screenId
      }, '*');
    } else {
      window.location.href = `../${screenId}/code.html`;
    }
  }

  function kirimSppdKeBku(rec) {
    if (!rec) return;
    const calc = calcTotalBiaya(rec);
    const total = calc.total;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        source: 'SIMAS_MODULE_BRIDGE',
        type: 'SEND_PIPELINE_ITEM',
        flow: 'sppd-to-bku',
        title: `SPPD ${rec.nomorSPPD} — ${rec.pegawai.nama} (${rec.maksud})`,
        code: rec.kodeRekening || '5.1.02.04.01.0003 — Perjalanan Dinas',
        qty: `${rec.lamaHari || 1} Hari • ${1 + (rec.pengikut ? rec.pengikut.length : 0)} Orang`,
        amount: total
      }, '*');
    }
    const list = loadRecords().map((r) => (r.id === rec.id ? Object.assign({}, r, { bkuSent: true }) : r));
    saveRecords(list);
    showToast(`Realisasi SPPD ${rec.nomorSPPD} (${formatRupiah(total)}) dikirim ke antrean BKU e-RKAS!`);
  }

  function getLogoKiri() {
    const s = globalState.school || {};
    if (s.logoDataUrl) return s.logoDataUrl;
    try {
      const fb = localStorage.getItem('simas_school_logo_fallback_v1');
      if (fb) return fb;
    } catch {}
    return "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="#0f766e" stroke="#f59e0b" stroke-width="4"/><text x="40" y="47" font-family="Arial" font-size="22" font-weight="bold" fill="#fff" text-anchor="middle">PEMDA</text></svg>'
    );
  }

  function getLogoKanan() {
    const st = loadSettings();
    if (st.logoKananDataUrl) return st.logoKananDataUrl;
    return "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><polygon points="40,6 72,24 72,56 40,74 8,56 8,24" fill="#1e3a8a" stroke="#60a5fa" stroke-width="3"/><text x="40" y="46" font-family="Arial" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle">TUT WURI</text></svg>'
    );
  }

  function renderKopSuratHtml() {
    const s = globalState.school || DEFAULT_GLOBAL.school;
    return `
      <div class="kop-box">
        <div><img class="kop-logo" src="${getLogoKiri()}" alt="Logo Daerah" /></div>
        <div class="kop-center">
          <div class="kop-l1">${escapeHtml(s.kopBaris1 || 'PEMERINTAH KABUPATEN ROKAN HULU')}</div>
          <div class="kop-l2">${escapeHtml(s.kopBaris2 || 'DINAS PENDIDIKAN PEMUDA DAN OLAHRAGA')}</div>
          <div class="kop-school">${escapeHtml((s.namaSekolah || 'SDN 039 Tambusai Utara').toUpperCase())}</div>
          <div class="kop-meta">NPSN: ${escapeHtml(s.npsn || '-')} • ${escapeHtml(s.alamat || '')}${s.email ? ' • Email: ' + escapeHtml(s.email) : ''}</div>
        </div>
        <div><img class="kop-logo" src="${getLogoKanan()}" alt="Logo Pendidikan" /></div>
      </div>`;
  }

  function renderSppdSidebar(activeScreen) {
    const s = globalState.school || DEFAULT_GLOBAL.school;
    const yr = (globalState.budget && globalState.budget.tahunAnggaran) || '2026';
    const items = [
      { id: 'dashboard_sppd', icon: 'dashboard', label: 'Daftar SPPD' },
      { id: 'buat_edit_sppd', icon: 'post_add', label: 'Buat / Edit SPPD' },
      { id: 'cetak_st_sppd', icon: 'print', label: 'Cetak ST & SPPD' },
      { id: 'kwitansi_dpr', icon: 'receipt_long', label: 'Kwitansi & DPR' },
      { id: 'laporan_rekap_sppd', icon: 'summarize', label: 'Laporan & Rekap' },
      { id: 'pengaturan_tarif_sppd', icon: 'tune', label: 'Tarif SBU & Pola' }
    ];
    return `
      <aside class="sppd-sidebar">
        <div>
          <div class="sppd-brand">
            <div class="sppd-brand-badge"><span class="material-symbols-outlined">luggage</span></div>
            <div>
              <h1>SPPD Sekolah</h1>
              <small>${escapeHtml(s.namaSekolah || 'SIMAS Terpadu')}</small>
            </div>
          </div>
          <nav class="sppd-nav">
            ${items.map((it) => `
              <a href="#" class="${it.id === activeScreen ? 'active' : ''}" data-sppd-nav="${it.id}">
                <span class="material-symbols-outlined" style="font-size:19px">${it.icon}</span>
                <span>${it.label}</span>
              </a>`).join('')}
            <a href="#" data-sppd-global="1" style="margin-top:8px;border-top:1px solid rgba(148,163,184,0.18);padding-top:12px;">
              <span class="material-symbols-outlined" style="font-size:19px">settings</span>
              <span>Pengaturan Pusat</span>
            </a>
          </nav>
        </div>
        <div class="sppd-sidebar-foot">
          Tahun Anggaran Aktif
          <strong>TA ${escapeHtml(yr)} • BOSP</strong>
          <div style="margin-top:4px;font-size:10.5px;color:#99f6e4">✓ Kop, Pejabat &amp; SDM Tersinkron</div>
        </div>
      </aside>`;
  }

  function bindSidebarNav(root) {
    (root || document).querySelectorAll('[data-sppd-nav]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = a.getAttribute('data-sppd-nav');
        if (target === 'buat_edit_sppd') setEditId('');
        navigateScreen(target);
      });
    });
    (root || document).querySelectorAll('[data-sppd-global]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ source: 'SIMAS_MODULE_BRIDGE', type: 'OPEN_GLOBAL_SETTINGS', tab: 'school' }, '*');
        }
      });
    });
  }

  function showToast(msg) {
    let el = document.getElementById('sppdToastEl');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sppdToastEl';
      el.className = 'sppd-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.__sppdToastTimer);
    window.__sppdToastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function onGlobalSync(fn) {
    stateListeners.push(fn);
    fn(globalState);
  }

  window.addEventListener('message', (ev) => {
    const d = ev && ev.data;
    if (!d || d.source !== 'SIMAS_SHELL' || d.type !== 'SYNC_STATE' || !d.state) return;
    const st = d.state;
    if (st.school) globalState.school = Object.assign({}, globalState.school, st.school);
    if (st.officials) globalState.officials = Object.assign({}, globalState.officials, st.officials);
    if (st.budget) globalState.budget = Object.assign({}, globalState.budget, st.budget);
    if (Array.isArray(st.employees) && st.employees.length) globalState.employees = st.employees;
    if (st.sppd) {
      if (Array.isArray(st.sppd.records) && st.sppd.records.length) {
        try {
          if (!localStorage.getItem(RECORDS_KEY)) {
            localStorage.setItem(RECORDS_KEY, JSON.stringify(st.sppd.records));
          }
        } catch {}
      }
      if (st.sppd.settings && typeof st.sppd.settings === 'object') {
        try {
          if (!localStorage.getItem(SETTINGS_KEY)) {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(st.sppd.settings));
          }
        } catch {}
      }
    }
    stateListeners.forEach((fn) => {
      try { fn(globalState); } catch {}
    });
  });

  function compressImageFile(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
        img.onload = () => {
          const limit = maxWidth || 960;
          let w = img.width;
          let h = img.height;
          if (w > limit) {
            h = Math.round((h * limit) / w);
            w = limit;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality || 0.78));
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  function renderKwitansiSheetHtml(rec, paperCls) {
    if (!rec) return '';
    const g = globalState;
    const st = loadSettings();
    const kota = st.kotaSurat || 'Tambusai Utara';
    const calc = calcTotalBiaya(rec);
    const rowsBiaya = [];
    if (calc.harian > 0) {
      rowsBiaya.push({
        uraian: `Uang Harian Perjalanan Dinas (${rec.biaya.uangHarianQty || 1} OH × ${formatRupiah(rec.biaya.uangHarianTarif)})`,
        jumlah: calc.harian,
        ket: `${rec.lamaHari || 1} hari • ${1 + ((rec.pengikut && rec.pengikut.length) || 0)} orang`
      });
    }
    if (calc.transport > 0) {
      rowsBiaya.push({
        uraian: `Biaya Transportasi / BBM / Tiket PP (${rec.alatAngkut || 'Transportasi'})`,
        jumlah: calc.transport,
        ket: 'Sesuai bukti / DPR'
      });
    }
    if (calc.penginapan > 0) {
      rowsBiaya.push({
        uraian: `Biaya Penginapan / Akomodasi (${rec.biaya.penginapanMalam} malam × ${formatRupiah(rec.biaya.penginapanTarif)})`,
        jumlah: calc.penginapan,
        ket: 'Sesuai kuitansi hotel'
      });
    }
    if (calc.representasi > 0) {
      rowsBiaya.push({
        uraian: 'Uang Representasi / Keperluan Dinas Lainnya',
        jumlah: calc.representasi,
        ket: 'Tambahan sesuai ketentuan'
      });
    }
    return `
      <article class="doc-sheet ${paperCls || ''}">
        ${renderKopSuratHtml()}
        <div class="doc-title">
          <h3>RINCIAN BIAYA PERJALANAN DINAS &amp; KWITANSI</h3>
          <p>Lampiran SPPD Nomor : ${escapeHtml(rec.nomorSPPD)} • Tanggal : ${formatTglIndo(rec.tglSurat)}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:10.5pt;margin-bottom:8px;">
          <tr><td style="width:155px;padding:2px 0;">Nama Pelaksana</td><td style="width:14px">:</td><td><strong>${escapeHtml(rec.pegawai.nama)}</strong> (NIP. ${escapeHtml(rec.pegawai.nip || '-')})</td></tr>
          <tr><td style="padding:2px 0;">Maksud Tugas</td><td>:</td><td>${escapeHtml(rec.maksud)}</td></tr>
          <tr><td style="padding:2px 0;">Tujuan &amp; Jadwal</td><td>:</td><td>${escapeHtml(rec.tempatTujuan)} (${formatTglIndo(rec.tglBerangkat)} s.d. ${formatTglIndo(rec.tglKembali)})</td></tr>
          <tr><td style="padding:2px 0;">Sumber Dana / Akun</td><td>:</td><td>${escapeHtml(rec.sumberDana || 'BOSP Reguler')} — ${escapeHtml(rec.kodeRekening || '-')}</td></tr>
        </table>
        <table class="official-tbl">
          <thead><tr><th style="width:36px">No</th><th>Perincian Biaya</th><th style="width:145px">Jumlah (Rp)</th><th style="width:160px">Keterangan</th></tr></thead>
          <tbody>
            ${rowsBiaya.map((rb, idx) => `<tr><td class="ctr">${idx + 1}</td><td>${escapeHtml(rb.uraian)}</td><td class="num">${formatRupiah(rb.jumlah)}</td><td>${escapeHtml(rb.ket)}</td></tr>`).join('')}
            <tr><td colspan="2" style="font-weight:700;text-align:right;">JUMLAH TOTAL</td><td class="num" style="font-weight:700;">${formatRupiah(calc.total)}</td><td></td></tr>
            <tr><td colspan="4" style="font-style:italic;font-weight:700;background:#f8fafc;">Terbilang : ${escapeHtml(terbilangRupiah(calc.total))}</td></tr>
          </tbody>
        </table>
        <div class="sig-row-2">
          <div>
            <div>Telah dibayar sejumlah :</div>
            <div style="font-weight:700;margin-bottom:6px;">${formatRupiah(calc.total)}</div>
            <div>Bendahara BOSP,</div>
            <div class="sig-space"></div>
            <div class="sig-name">${escapeHtml(g.officials.bendahara)}</div>
            <div>NIP. ${escapeHtml(g.officials.nipBendahara)}</div>
          </div>
          <div>
            <div>${escapeHtml(kota)}, ${formatTglIndo(rec.tglKembali || rec.tglSurat)}</div>
            <div>Telah menerima jumlah uang sebesar : <strong>${formatRupiah(calc.total)}</strong></div>
            <div>Yang Menerima,</div>
            <div class="sig-space"></div>
            <div class="sig-name">${escapeHtml(rec.pegawai.nama)}</div>
            <div>NIP. ${escapeHtml(rec.pegawai.nip || '-')}</div>
          </div>
        </div>
        <div style="margin-top:16px;padding-top:12px;border-top:2px solid #000;page-break-inside:avoid;">
          <div style="text-align:center;font-weight:700;text-decoration:underline;margin-bottom:8px;">PERHITUNGAN SPPD RAMPUNG</div>
          <table style="width:100%;max-width:440px;font-size:10.5pt;border-collapse:collapse;">
            <tr><td style="padding:2px 0;">Ditetapkan sejumlah</td><td style="width:14px">:</td><td class="num" style="font-weight:700;">${formatRupiah(calc.total)}</td></tr>
            <tr><td style="padding:2px 0;">Yang telah dibayar semula</td><td>:</td><td class="num">${formatRupiah(calc.total)}</td></tr>
            <tr><td style="padding:2px 0;border-top:1px solid #000;font-weight:700;">Sisa kurang / lebih</td><td style="border-top:1px solid #000;">:</td><td class="num" style="border-top:1px solid #000;font-weight:700;">Rp 0</td></tr>
          </table>
          <div class="sig-row-right" style="margin-top:10px;">
            <div class="sig-block">
              <div>Mengetahui / Menyetujui,</div>
              <div style="font-weight:700;">Kepala Sekolah</div>
              <div class="sig-space"></div>
              <div class="sig-name">${escapeHtml(g.officials.kepalaSekolah)}</div>
              <div>NIP. ${escapeHtml(g.officials.nipKepsek)}</div>
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderDprSheetHtml(rec, paperCls) {
    if (!rec) return '';
    const g = globalState;
    const st = loadSettings();
    const kota = st.kotaSurat || 'Tambusai Utara';
    const dprItems = rec.dprItems || [];
    const totalDpr = calcTotalDpr(rec);
    return `
      <article class="doc-sheet ${paperCls || ''}">
        ${renderKopSuratHtml()}
        <div class="doc-title">
          <h3>DAFTAR PENGELUARAN RIIL (DPR)</h3>
          <p>Lampiran SPPD Nomor : ${escapeHtml(rec.nomorSPPD)}</p>
        </div>
        <p style="margin:6px 0 8px;">Yang bertanda tangan di bawah ini:</p>
        <table style="width:100%;border-collapse:collapse;font-size:10.5pt;margin-bottom:10px;">
          <tr><td style="width:130px;padding:2px 0;">Nama</td><td style="width:14px">:</td><td><strong>${escapeHtml(rec.pegawai.nama)}</strong></td></tr>
          <tr><td style="padding:2px 0;">NIP</td><td>:</td><td>${escapeHtml(rec.pegawai.nip || '-')}</td></tr>
          <tr><td style="padding:2px 0;">Jabatan</td><td>:</td><td>${escapeHtml(rec.pegawai.jabatan || '-')} — ${escapeHtml(g.school.namaSekolah)}</td></tr>
        </table>
        <p style="text-align:justify;margin-bottom:10px;">
          Berdasarkan Surat Tugas Nomor <strong>${escapeHtml(rec.nomorST)}</strong> dan SPPD Nomor <strong>${escapeHtml(rec.nomorSPPD)}</strong> tanggal ${formatTglIndo(rec.tglSurat)}, dengan ini menyatakan bahwa pengeluaran operasional perjalanan dinas berikut ini tidak tersedia bukti cetak resminya namun benar-benar dikeluarkan untuk pelaksanaan tugas:
        </p>
        <table class="official-tbl">
          <thead><tr><th style="width:36px">No</th><th>Uraian Pengeluaran Riil</th><th style="width:145px">Jumlah (Rp)</th><th style="width:170px">Keterangan</th></tr></thead>
          <tbody>
            ${dprItems.length === 0 ? '<tr><td colspan="4" class="ctr" style="padding:14px;">Tidak ada pengeluaran riil tanpa struk pada SPPD ini.</td></tr>' : dprItems.map((it, i) => `<tr><td class="ctr">${i + 1}</td><td>${escapeHtml(it.uraian)}</td><td class="num">${formatRupiah(it.jumlah)}</td><td>${escapeHtml(it.ket || '-')}</td></tr>`).join('')}
            <tr><td colspan="2" style="font-weight:700;text-align:right;">JUMLAH PENGELUARAN RIIL</td><td class="num" style="font-weight:700;">${formatRupiah(totalDpr)}</td><td></td></tr>
            <tr><td colspan="4" style="font-style:italic;font-weight:700;background:#f8fafc;">Terbilang : ${escapeHtml(terbilangRupiah(totalDpr))}</td></tr>
          </tbody>
        </table>
        <p style="text-align:justify;margin-top:10px;">Pernyataan ini dibuat dengan sebenar-benarnya sebagai pertanggungjawaban biaya perjalanan dinas sesuai ketentuan yang berlaku di sekolah.</p>
        <div class="sig-row-2" style="margin-top:22px;">
          <div>
            <div>Mengetahui / Menyetujui,</div>
            <div style="font-weight:700;">Kepala Sekolah</div>
            <div class="sig-space"></div>
            <div class="sig-name">${escapeHtml(g.officials.kepalaSekolah)}</div>
            <div>NIP. ${escapeHtml(g.officials.nipKepsek)}</div>
          </div>
          <div>
            <div>${escapeHtml(kota)}, ${formatTglIndo(rec.tglKembali || rec.tglSurat)}</div>
            <div style="font-weight:700;">Pelaksana Perjalanan Dinas,</div>
            <div class="sig-space"></div>
            <div class="sig-name">${escapeHtml(rec.pegawai.nama)}</div>
            <div>NIP. ${escapeHtml(rec.pegawai.nip || '-')}</div>
          </div>
        </div>
      </article>`;
  }

  function renderLaporanSheetHtml(rec, paperCls) {
    if (!rec) return '';
    const g = globalState;
    const st = loadSettings();
    const kota = st.kotaSurat || 'Tambusai Utara';
    const lap = rec.laporan || {};
    return `
      <article class="doc-sheet ${paperCls || ''}">
        ${renderKopSuratHtml()}
        <div class="doc-title">
          <h3>LAPORAN HASIL PERJALANAN DINAS</h3>
          <p>Nomor SPPD : ${escapeHtml(rec.nomorSPPD)}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:11pt;margin-bottom:12px;">
          <tr><td style="width:190px;padding:3px 0;font-weight:700;">1. Dasar Pelaksanaan</td><td style="width:14px">:</td><td>Surat Tugas No. ${escapeHtml(rec.nomorST)} tanggal ${formatTglIndo(rec.tglSurat)}</td></tr>
          <tr><td style="padding:3px 0;font-weight:700;">2. Pelaksana Tugas</td><td>:</td><td><strong>${escapeHtml(rec.pegawai.nama)}</strong> (NIP. ${escapeHtml(rec.pegawai.nip || '-')})${rec.pengikut && rec.pengikut.length ? ', bersama ' + rec.pengikut.map((p) => escapeHtml(p.nama)).join(', ') : ''}</td></tr>
          <tr><td style="padding:3px 0;font-weight:700;">3. Maksud / Kegiatan</td><td>:</td><td>${escapeHtml(rec.maksud)}</td></tr>
          <tr><td style="padding:3px 0;font-weight:700;">4. Waktu Pelaksanaan</td><td>:</td><td>${formatHariTglIndo(rec.tglBerangkat)}${rec.tglKembali && rec.tglKembali !== rec.tglBerangkat ? ' s.d. ' + formatHariTglIndo(rec.tglKembali) : ''} (${rec.lamaHari || 1} Hari)</td></tr>
          <tr><td style="padding:3px 0;font-weight:700;">5. Tempat Tujuan</td><td>:</td><td>${escapeHtml(rec.tempatTujuan)}</td></tr>
          <tr><td style="padding:3px 0;font-weight:700;">6. Pejabat / Pihak Ditemui</td><td>:</td><td id="pvLapPejabat">${escapeHtml(lap.pejabatTujuan || '-')}</td></tr>
        </table>
        <div style="margin:12px 0;">
          <div style="font-weight:700;margin-bottom:4px;">7. Uraian Hasil Pelaksanaan Tugas :</div>
          <div id="pvLapHasil" style="white-space:pre-line;text-align:justify;padding:8px 10px;border:1px solid #000;min-height:90px;">${escapeHtml(lap.hasil || 'Pelaksanaan perjalanan dinas berjalan lancar sesuai agenda yang ditetapkan.')}</div>
        </div>
        <div style="margin:12px 0;">
          <div style="font-weight:700;margin-bottom:4px;">8. Kesimpulan &amp; Tindak Lanjut di Sekolah :</div>
          <div id="pvLapTindak" style="white-space:pre-line;text-align:justify;padding:8px 10px;border:1px solid #000;min-height:70px;">${escapeHtml(lap.tindakLanjut || 'Hasil kegiatan akan disosialisasikan kepada dewan guru dan ditindaklanjuti dalam administrasi sekolah.')}</div>
        </div>
        <p style="text-align:justify;margin-top:10px;">Demikian laporan hasil perjalanan dinas ini dibuat sebagai bahan pertanggungjawaban sebagaimana mestinya.</p>
        <div class="sig-row-2" style="margin-top:22px;">
          <div>
            <div>Mengetahui,</div>
            <div style="font-weight:700;">Kepala Sekolah</div>
            <div class="sig-space"></div>
            <div class="sig-name">${escapeHtml(g.officials.kepalaSekolah)}</div>
            <div>NIP. ${escapeHtml(g.officials.nipKepsek)}</div>
          </div>
          <div>
            <div>${escapeHtml(kota)}, ${formatTglIndo(rec.tglKembali || rec.tglSurat)}</div>
            <div style="font-weight:700;">Pelaksana Perjalanan Dinas,</div>
            <div class="sig-space"></div>
            <div class="sig-name">${escapeHtml(rec.pegawai.nama)}</div>
            <div>NIP. ${escapeHtml(rec.pegawai.nip || '-')}</div>
          </div>
        </div>
      </article>`;
  }

  function renderDokumentasiSheetHtml(rec, paperCls) {
    if (!rec) return '';
    const g = globalState;
    const st = loadSettings();
    const kota = st.kotaSurat || 'Tambusai Utara';
    const docs = Array.isArray(rec.dokumentasi) ? rec.dokumentasi : [];
    const chunks = [];
    if (docs.length === 0) {
      chunks.push([]);
    } else {
      for (let i = 0; i < docs.length; i += 4) {
        chunks.push(docs.slice(i, i + 4));
      }
    }
    return chunks.map((pageDocs, pageIdx) => `
      <article class="doc-sheet ${paperCls || ''}">
        ${renderKopSuratHtml()}
        <div class="doc-title">
          <h3>LAMPIRAN DOKUMENTASI KEGIATAN &amp; BUKTI SPPD${chunks.length > 1 ? ' (HAL. ' + (pageIdx + 1) + ')' : ''}</h3>
          <p>Nomor SPPD : ${escapeHtml(rec.nomorSPPD)} • ${escapeHtml(rec.maksud)}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:10pt;margin-bottom:8px;">
          <tr><td style="width:140px;padding:2px 0;">Pelaksana</td><td style="width:12px">:</td><td><strong>${escapeHtml(rec.pegawai.nama)}</strong></td></tr>
          <tr><td style="padding:2px 0;">Tempat / Tanggal</td><td>:</td><td>${escapeHtml(rec.tempatTujuan)} • ${formatTglIndo(rec.tglBerangkat)}${rec.tglKembali && rec.tglKembali !== rec.tglBerangkat ? ' s.d. ' + formatTglIndo(rec.tglKembali) : ''}</td></tr>
        </table>
        ${pageDocs.length === 0 ? `
          <div style="border:1px dashed #64748b;padding:42px 20px;text-align:center;color:#475569;margin:16px 0;">
            Belum ada foto dokumentasi / bukti pendukung yang diunggah untuk SPPD ini.<br/>
            Unggah foto kegiatan, struk BBM/hotel, atau daftar hadir melalui menu <strong>Laporan &amp; Rekap → Dokumentasi SPPD</strong> atau <strong>Edit SPPD</strong>.
          </div>
        ` : `
          <div class="doc-photo-grid">
            ${pageDocs.map((ph, idx) => `
              <div class="doc-photo-frame">
                <img src="${ph.dataUrl}" alt="${escapeHtml(ph.caption || 'Dokumentasi SPPD')}" />
                <div class="doc-photo-cap">
                  <strong>Foto ${pageIdx * 4 + idx + 1} (${escapeHtml(ph.kategori || 'Dokumentasi')}):</strong><br/>
                  ${escapeHtml(ph.caption || rec.maksud)}
                </div>
              </div>`).join('')}
          </div>
        `}
        ${pageIdx === chunks.length - 1 ? `
          <div class="sig-row-2" style="margin-top:16px;">
            <div>
              <div>Mengetahui,</div>
              <div style="font-weight:700;">Kepala Sekolah</div>
              <div class="sig-space"></div>
              <div class="sig-name">${escapeHtml(g.officials.kepalaSekolah)}</div>
              <div>NIP. ${escapeHtml(g.officials.nipKepsek)}</div>
            </div>
            <div>
              <div>${escapeHtml(kota)}, ${formatTglIndo(rec.tglKembali || rec.tglSurat)}</div>
              <div style="font-weight:700;">Pelaksana Perjalanan Dinas,</div>
              <div class="sig-space"></div>
              <div class="sig-name">${escapeHtml(rec.pegawai.nama)}</div>
              <div>NIP. ${escapeHtml(rec.pegawai.nip || '-')}</div>
            </div>
          </div>` : ''}
      </article>`).join('');
  }

  window.SPPD_CORE = {
    DEFAULT_SETTINGS,
    BULAN_ID,
    escapeHtml,
    formatRupiah,
    terbilangRupiah,
    formatTglIndo,
    formatHariTglIndo,
    hitungLamaHari,
    calcTotalBiaya,
    calcTotalDpr,
    compressImageFile,
    loadSettings,
    saveSettings,
    loadRecords,
    saveRecords,
    getActiveId,
    setActiveId,
    getEditId,
    setEditId,
    getActiveRecord,
    formatPattern,
    navigateScreen,
    kirimSppdKeBku,
    renderKopSuratHtml,
    renderKwitansiSheetHtml,
    renderDprSheetHtml,
    renderLaporanSheetHtml,
    renderDokumentasiSheetHtml,
    renderSppdSidebar,
    bindSidebarNav,
    showToast,
    onGlobalSync,
    getGlobal: () => globalState
  };
})();
