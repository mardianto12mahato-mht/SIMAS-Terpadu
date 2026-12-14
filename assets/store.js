/**
 * SIMAS Terpadu — Hybrid State Store (Mode Cloud Aman Google Sheets + Mode Lokal/Demo)
 * - Mode Cloud (saat GAS_API_URL terisi): Sumber kebenaran ada di Google Sheets, role dikunci token HMAC server,
 *   cache sementara hanya di sessionStorage (tidak menaruh data sensitif di localStorage).
 * - Mode Lokal/Demo (sebelum GAS dihubungkan): Tersimpan di localStorage agar dapat diuji langsung offline.
 */
(function () {
  const LOCAL_DEMO_KEY = 'simas_unified_state_v2';

  const DEFAULT_STATE = {
    school: {
      namaSekolah: 'SDN 039 Tambusai Utara',
      singkatan: 'SDN039TU',
      npsn: '10495762',
      dinas: 'Dinas Pendidikan Pemuda dan Olahraga Kab. Rokan Hulu',
      kopBaris1: 'PEMERINTAH KABUPATEN ROKAN HULU',
      kopBaris2: 'DINAS PENDIDIKAN PEMUDA DAN OLAHRAGA',
      alamat: 'Desa Mahato, Kec. Tambusai Utara, Kab. Rokan Hulu, Riau 28558',
      telepon: '(0762) 91234',
      email: 'sdn039tambusaiutara@sekolah.id',
      logoDataUrl: ''
    },
    officials: {
      kepalaSekolah: 'Drs. H. Ahmad Fauzi, M.Pd.',
      nipKepsek: '19680514 199303 1 004',
      bendahara: 'Siti Rahmawati, S.Pd.',
      nipBendahara: '19841122 201001 2 015',
      pengurusBarang: 'Budi Santoso, S.Pd.',
      nipPengurusBarang: '19860410 201407 1 002',
      ketuaKomite: 'H. Syamsul Bahri',
      operatorTu: 'Aqmar Pratama, S.Kom.'
    },
    employees: [
      { id: 'emp-1', nama: 'Drs. H. Ahmad Fauzi, M.Pd.', nip: '19680514 199303 1 004', jabatan: 'Kepala Sekolah', status: 'PNS', golongan: 'IV/a', peranGugus: 'Ketua KKKS Gugus III' },
      { id: 'emp-2', nama: 'Siti Rahmawati, S.Pd.', nip: '19841122 201001 2 015', jabatan: 'Bendahara BOSP / Guru Kelas VI', status: 'PNS', golongan: 'III/d', peranGugus: 'Bendahara KKG' },
      { id: 'emp-3', nama: 'Budi Santoso, S.Pd.', nip: '19860410 201407 1 002', jabatan: 'Pengurus Barang / Guru Kelas V', status: 'PNS', golongan: 'III/c', peranGugus: 'Anggota KKG' },
      { id: 'emp-4', nama: 'Rina Marlina, S.Pd.SD', nip: '19890715 201903 2 008', jabatan: 'Guru Kelas IV', status: 'PPPK', golongan: 'IX', peranGugus: 'Sekretaris KKG' },
      { id: 'emp-5', nama: 'Aqmar Pratama, S.Kom.', nip: '-', jabatan: 'Operator Sekolah / Tata Usaha', status: 'Honorer', golongan: '-', peranGugus: 'Admin IT Gugus' }
    ],
    budget: {
      tahunAnggaran: '2026',
      semesterAktif: 'Tahap 1 (Jan–Jun)',
      paguReguler: 245000000,
      paguKinerja: 0,
      paguDaerah: 0,
      silpa: 0
    },
    numbering: {
      polaSurat: '{NO}/{SINGKATAN}/{KLAS}/{BLN_RM}/{THN}',
      polaKwitansi: 'BPU{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      polaInventaris: 'INV/{SINGKATAN}/{RUANG}/{THN}/{NO}',
      polaArsipRkas: 'RKAS/{SINGKATAN}/{THN}/{NO}',
      urlQrVerifikasi: 'https://sdn039.sekolah.id/verifikasi'
    },
    pipeline: {
      enabled: true,
      transfers: [
        {
          id: 'tr-init-1',
          flow: 'pbd-to-erkas',
          fromModule: 'generator-pbd',
          toModule: 'e-rkas',
          toScreen: '2._menyusun_kertas_kerja',
          title: 'Pengadaan Buku Teks Literasi & Pojok Baca Kelas',
          code: '03.03.05 — Pengembangan Perpustakaan',
          amount: 18500000,
          qty: '1 Paket',
          status: 'siap_impor',
          createdAt: '2026-03-10 09:15'
        },
        {
          id: 'tr-init-2',
          flow: 'belanja-to-sibas',
          fromModule: 'daftar-belanja',
          toModule: 'sibas-aset',
          toScreen: 'data_inventaris_buku_induk',
          title: 'Laptop Acer Chromebook 14" & Proyektor Epson EB-X51',
          code: 'Belanja Modal Peralatan & Mesin (SIPLah)',
          amount: 14250000,
          qty: '2 Unit',
          status: 'siap_impor',
          createdAt: '2026-03-12 14:20'
        },
        {
          id: 'tr-init-3',
          flow: 'amprah-to-bku',
          fromModule: 'amprah-kwitansi',
          toModule: 'e-rkas',
          toScreen: '6._lembar_bku_bulanan',
          title: 'Amprah Honorarium Tenaga Kependidikan & Ekstrakurikuler (Maret)',
          code: 'BPU01/SDN039TU/III/2026',
          amount: 6400000,
          qty: '6 Penerima',
          status: 'siap_impor',
          createdAt: '2026-03-15 11:05'
        }
      ]
    },
    appearance: {
      themeMode: 'module',
      showSyncBanner: true
    },
    auth: {
      activeRoleId: 'admin'
    },
    notifications: {
      kkgReminderH1: true,
      bkuMonthlyDue: true,
      rkasVerificationAlert: true,
      sibasAuditReminder: false
    },
    sppd: {
      records: [],
      settings: null
    }
  };

  const ROLES = [
    {
      id: 'admin',
      name: 'Admin / Operator Sekolah',
      badge: 'Akses Penuh',
      userName: 'Aqmar Pratama, S.Kom.',
      scope: 'Internal Sekolah + Gugus',
      canEditGlobalSettings: true,
      canManageUsers: true,
      allowedModules: ['generator-pbd', 'e-rkas', 'daftar-belanja', 'amprah-kwitansi', 'sibas-aset', 'surat-sekolah', 'kkg-kkks', 'sppd-sekolah']
    },
    {
      id: 'kepsek',
      name: 'Kepala Sekolah',
      badge: 'Pimpinan',
      userName: 'Drs. H. Ahmad Fauzi, M.Pd.',
      scope: 'Internal Sekolah + Gugus',
      canEditGlobalSettings: true,
      canManageUsers: true,
      allowedModules: ['generator-pbd', 'e-rkas', 'daftar-belanja', 'amprah-kwitansi', 'sibas-aset', 'surat-sekolah', 'kkg-kkks', 'sppd-sekolah']
    },
    {
      id: 'bendahara',
      name: 'Bendahara BOSP',
      badge: 'Keuangan',
      userName: 'Siti Rahmawati, S.Pd.',
      scope: 'Internal Keuangan & Aset',
      canEditGlobalSettings: true,
      canManageUsers: false,
      allowedModules: ['generator-pbd', 'e-rkas', 'daftar-belanja', 'amprah-kwitansi', 'sibas-aset', 'sppd-sekolah']
    },
    {
      id: 'pengurus-barang',
      name: 'Pengurus Barang / Aset',
      badge: 'Sarpras',
      userName: 'Budi Santoso, S.Pd.',
      scope: 'Internal Aset & Belanja',
      canEditGlobalSettings: false,
      canManageUsers: false,
      allowedModules: ['sibas-aset', 'daftar-belanja', 'generator-pbd']
    },
    {
      id: 'tata-usaha',
      name: 'Tata Usaha / Persuratan',
      badge: 'Administrasi',
      userName: 'Staf Tata Usaha',
      scope: 'Tata Usaha & Gugus',
      canEditGlobalSettings: false,
      canManageUsers: false,
      allowedModules: ['surat-sekolah', 'sibas-aset', 'kkg-kkks', 'sppd-sekolah']
    },
    {
      id: 'verifikator',
      name: 'Verifikator Dinas',
      badge: 'Pengawas',
      userName: 'Tim Verifikator Disdikpora',
      scope: 'Verifikasi PBD & e-RKAS',
      canEditGlobalSettings: false,
      canManageUsers: false,
      allowedModules: ['e-rkas', 'generator-pbd']
    },
    {
      id: 'anggota-gugus',
      name: 'Anggota Gugus KKG/KKKS (Sekolah Lain)',
      badge: 'Terisolasi',
      userName: 'Guru SDN 016 Tambusai Utara',
      scope: 'Hanya Portal Gugus KKG/KKKS',
      canEditGlobalSettings: false,
      canManageUsers: false,
      allowedModules: ['kkg-kkks']
    }
  ];

  const PIPELINE_FLOWS = {
    'pbd-to-erkas': {
      id: 'pbd-to-erkas',
      label: 'Pra-ARKAS PBD → Kertas Kerja e-RKAS',
      sourceModule: 'generator-pbd',
      sourceScreens: ['5._kertas_kerja_pra_arkas', '4._rkt'],
      targetModule: 'e-rkas',
      targetScreens: ['2._menyusun_kertas_kerja', '1._penganggaran_home'],
      actionLabel: 'Kirim ke e-RKAS',
      defaultCode: '03.03.05 — Kegiatan PBD',
      placeholderTitle: 'Nama kegiatan/program dari Pra-ARKAS...'
    },
    'belanja-to-sibas': {
      id: 'belanja-to-sibas',
      label: 'Daftar Belanja Modal → Buku Induk SIBAS',
      sourceModule: 'daftar-belanja',
      sourceScreens: ['daftar_belanja', 'modal_tambah_edit_belanja'],
      targetModule: 'sibas-aset',
      targetScreens: ['data_inventaris_buku_induk', 'dashboard_rekapitulasi'],
      actionLabel: 'Kirim Aset ke SIBAS',
      defaultCode: 'Belanja Modal (SIPLah/BOSP)',
      placeholderTitle: 'Nama barang/aset modal yang dibeli...'
    },
    'amprah-to-bku': {
      id: 'amprah-to-bku',
      label: 'Amprah & Kwitansi → BKU e-RKAS',
      sourceModule: 'amprah-kwitansi',
      sourceScreens: ['amprah_daftar_form', 'kwitansi'],
      targetModule: 'e-rkas',
      targetScreens: ['6._lembar_bku_bulanan', '5._penatausahaan_bku'],
      actionLabel: 'Catat ke BKU e-RKAS',
      defaultCode: 'BPU/Amprah Realisasi',
      placeholderTitle: 'Uraian amprah / kwitansi pembayaran...'
    },
    'sppd-to-bku': {
      id: 'sppd-to-bku',
      label: 'SPPD Sekolah → BKU e-RKAS',
      sourceModule: 'sppd-sekolah',
      sourceScreens: ['dashboard_sppd', 'kwitansi_dpr', 'laporan_rekap_sppd'],
      targetModule: 'e-rkas',
      targetScreens: ['6._lembar_bku_bulanan', '5._penatausahaan_bku'],
      actionLabel: 'Catat SPPD ke BKU',
      defaultCode: '5.1.02.04.01.0003 — Perjalanan Dinas',
      placeholderTitle: 'Uraian realisasi perjalanan dinas / SPPD...'
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function deepMerge(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return deepClone(base);
    const out = deepClone(base);
    Object.keys(incoming).forEach((k) => {
      if (
        incoming[k] &&
        typeof incoming[k] === 'object' &&
        !Array.isArray(incoming[k]) &&
        out[k] &&
        typeof out[k] === 'object' &&
        !Array.isArray(out[k])
      ) {
        out[k] = deepMerge(out[k], incoming[k]);
      } else {
        out[k] = deepClone(incoming[k]);
      }
    });
    return out;
  }

  function loadLocalDemo() {
    try {
      const raw = localStorage.getItem(LOCAL_DEMO_KEY);
      return raw ? deepMerge(DEFAULT_STATE, JSON.parse(raw)) : deepClone(DEFAULT_STATE);
    } catch {
      return deepClone(DEFAULT_STATE);
    }
  }

  let currentState = loadLocalDemo();
  let serverUser = null;
  const listeners = [];

  function notify() {
    listeners.forEach((fn) => {
      try { fn(currentState); } catch { /* noop */ }
    });
  }

  function persistLocalIfDemo() {
    if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) return;
    try {
      localStorage.setItem(LOCAL_DEMO_KEY, JSON.stringify(currentState));
    } catch { /* ignore */ }
  }

  function formatRupiah(num) {
    return 'Rp ' + Math.round(Number(num) || 0).toLocaleString('id-ID');
  }

  function getTotalPagu(budget) {
    const b = budget || currentState.budget;
    return (Number(b.paguReguler) || 0) + (Number(b.paguKinerja) || 0) + (Number(b.paguDaerah) || 0) + (Number(b.silpa) || 0);
  }

  function previewNumber(pattern, extra) {
    const s = currentState.school;
    const b = currentState.budget;
    const now = new Date();
    const romanMonths = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const map = Object.assign(
      {
        '{NO}': '001',
        '{SINGKATAN}': s.singkatan || 'SDN039TU',
        '{KLAS}': '421.2',
        '{RUANG}': 'KLS-6A',
        '{BLN}': String(now.getMonth() + 1).padStart(2, '0'),
        '{BLN_RM}': romanMonths[now.getMonth()],
        '{THN}': b.tahunAnggaran || '2026'
      },
      extra || {}
    );
    let out = String(pattern || '');
    Object.keys(map).forEach((tok) => {
      out = out.split(tok).join(map[tok]);
    });
    return out;
  }

  window.SIMAS_STORE = {
    ROLES,
    PIPELINE_FLOWS,
    DEFAULT_STATE: deepClone(DEFAULT_STATE),

    getState() {
      return currentState;
    },

    subscribe(fn) {
      listeners.push(fn);
    },

    // Terapkan hasil boot dari server Google Apps Script (Cloud Mode)
    hydrateFromServer(bootData) {
      if (!bootData) return;
      if (bootData.me) serverUser = bootData.me;
      if (bootData.state) {
        currentState = deepMerge(DEFAULT_STATE, bootData.state);
        if (bootData.me && bootData.me.role) {
          currentState.auth.activeRoleId = bootData.me.role;
        }
      }
      notify();
    },

    clearServerUser() {
      serverUser = null;
      currentState = loadLocalDemo();
      notify();
    },

    getServerUser() {
      return serverUser;
    },

    getActiveRole() {
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode() && serverUser) {
        const base = ROLES.find((r) => r.id === serverUser.role) || ROLES[ROLES.length - 1];
        const srvAllowed = Array.isArray(serverUser.allowedModules) ? serverUser.allowedModules.slice() : base.allowedModules.slice();
        if (serverUser.role !== 'anggota-gugus' && serverUser.role !== 'verifikator' && serverUser.role !== 'pengurus-barang' && !srvAllowed.includes('sppd-sekolah')) {
          srvAllowed.push('sppd-sekolah');
        }
        return Object.assign({}, base, {
          id: serverUser.role,
          name: serverUser.roleName || base.name,
          userName: serverUser.nama || serverUser.username,
          canEditGlobalSettings: !!serverUser.canEditGlobalSettings,
          canManageUsers: !!serverUser.canManageUsers,
          allowedModules: srvAllowed
        });
      }
      return ROLES.find((r) => r.id === currentState.auth.activeRoleId) || ROLES[0];
    },

    canAccessModule(moduleId) {
      return this.getActiveRole().allowedModules.includes(moduleId);
    },

    setActiveRole(roleId) {
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) return; // Role dikunci oleh token HMAC server!
      if (!ROLES.some((r) => r.id === roleId)) return;
      currentState.auth.activeRoleId = roleId;
      persistLocalIfDemo();
      notify();
    },

    async updateSection(section, patch) {
      const nextVal = Array.isArray(patch) ? deepClone(patch) : Object.assign({}, currentState[section], patch);
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        const keyToSave = section === 'pipeline' ? 'pipeline_enabled' : section;
        const valToSave = section === 'pipeline' ? !!nextVal.enabled : nextVal;
        await window.SIMAS_API.call('settings.saveSection', { section: keyToSave, value: valToSave });
      }
      currentState[section] = nextVal;
      persistLocalIfDemo();
      notify();
    },

    replaceAll(newState) {
      currentState = deepMerge(DEFAULT_STATE, newState);
      persistLocalIfDemo();
      notify();
    },

    resetDefaults() {
      currentState = deepClone(DEFAULT_STATE);
      persistLocalIfDemo();
      notify();
    },

    async addEmployee(emp) {
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        const created = await window.SIMAS_API.call('employees.add', emp);
        currentState.employees.push(created);
        notify();
        return created;
      }
      const item = Object.assign({ id: 'emp-' + Date.now() }, emp);
      currentState.employees.push(item);
      persistLocalIfDemo();
      notify();
      return item;
    },

    async deleteEmployee(id) {
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        await window.SIMAS_API.call('employees.delete', { id: id });
      }
      currentState.employees = currentState.employees.filter((e) => e.id !== id);
      persistLocalIfDemo();
      notify();
    },

    async addTransfer(payload) {
      const flow = PIPELINE_FLOWS[payload.flow];
      if (!flow) return null;
      const body = {
        flow: flow.id,
        fromModule: flow.sourceModule,
        toModule: flow.targetModule,
        toScreen: flow.targetScreens[0],
        title: payload.title || 'Data Terintegrasi',
        code: payload.code || flow.defaultCode,
        amount: Number(payload.amount) || 0,
        qty: payload.qty || '1 Paket'
      };
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        const created = await window.SIMAS_API.call('pipeline.add', body);
        currentState.pipeline.transfers.unshift(created);
        notify();
        return created;
      }
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const item = Object.assign({ id: 'tr-' + Date.now(), status: 'siap_impor', createdAt: stamp }, body);
      currentState.pipeline.transfers.unshift(item);
      persistLocalIfDemo();
      notify();
      return item;
    },

    async markTransferImported(id) {
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        await window.SIMAS_API.call('pipeline.markImported', { id: id });
      }
      const t = currentState.pipeline.transfers.find((x) => x.id === id);
      if (t) {
        t.status = 'diimpor';
        persistLocalIfDemo();
        notify();
      }
    },

    async deleteTransfer(id) {
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        await window.SIMAS_API.call('pipeline.delete', { id: id });
      }
      currentState.pipeline.transfers = currentState.pipeline.transfers.filter((x) => x.id !== id);
      persistLocalIfDemo();
      notify();
    },

    getPendingTransfersFor(moduleId, screenId) {
      if (!currentState.pipeline.enabled) return [];
      return currentState.pipeline.transfers.filter((t) => {
        if (t.status !== 'siap_impor') return false;
        const flow = PIPELINE_FLOWS[t.flow];
        return t.toModule === moduleId && (!screenId || (flow && flow.targetScreens.includes(screenId)));
      });
    },

    getSourceFlowFor(moduleId, screenId) {
      if (!currentState.pipeline.enabled) return null;
      return (
        Object.values(PIPELINE_FLOWS).find(
          (f) => f.sourceModule === moduleId && f.sourceScreens.includes(screenId)
        ) || null
      );
    },

    formatRupiah,
    getTotalPagu,
    previewNumber
  };
})();
