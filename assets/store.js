/**
 * SIMAS Terpadu — Hybrid State Store (Mode Cloud Aman Google Sheets + Mode Lokal/Demo)
 * - Mode Cloud (saat GAS_API_URL terisi): Sumber kebenaran ada di Google Sheets, role dikunci token HMAC server,
 *   cache sementara hanya di sessionStorage (tidak menaruh data sensitif di localStorage).
 * - Mode Lokal/Demo (sebelum GAS dihubungkan): Tersimpan di localStorage agar dapat diuji langsung offline.
 */
(function () {
  const LOCAL_DEMO_KEY = 'simas_unified_state_v2';
  const DEMO_PURGE_FLAG = 'simas_demo_purged_v20261214';

  const DEFAULT_STATE = {
    school: {
      namaSekolah: '',
      singkatan: 'SEKOLAH',
      npsn: '',
      dinas: '',
      kopBaris1: 'PEMERINTAH KABUPATEN / KOTA',
      kopBaris2: 'DINAS PENDIDIKAN',
      alamat: '',
      telepon: '',
      email: '',
      logoDataUrl: '',
      logoKananDataUrl: ''
    },
    officials: {
      kepalaSekolah: '',
      nipKepsek: '',
      bendahara: '',
      nipBendahara: '',
      pengurusBarang: '',
      nipPengurusBarang: '',
      ketuaKomite: '',
      operatorTu: ''
    },
    employees: [],
    budget: {
      tahunAnggaran: '2026',
      semesterAktif: 'Tahap 1 (Jan–Jun)',
      paguReguler: 0,
      paguKinerja: 0,
      paguDaerah: 0,
      silpa: 0
    },
    numbering: {
      polaSurat: '{NO}/{SINGKATAN}/{KLAS}/{BLN_RM}/{THN}',
      polaKwitansi: 'BPU{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      polaInventaris: 'INV/{SINGKATAN}/{RUANG}/{THN}/{NO}',
      polaArsipRkas: 'RKAS/{SINGKATAN}/{THN}/{NO}',
      urlQrVerifikasi: ''
    },
    pipeline: {
      enabled: true,
      transfers: []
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
      userName: 'Admin / Operator Sekolah',
      scope: 'Internal Sekolah + Gugus',
      canEditGlobalSettings: true,
      canManageUsers: true,
      allowedModules: ['generator-pbd', 'e-rkas', 'daftar-belanja', 'amprah-kwitansi', 'sibas-aset', 'surat-sekolah', 'kkg-kkks', 'sppd-sekolah', 'presensi-kegiatan']
    },
    {
      id: 'kepsek',
      name: 'Kepala Sekolah',
      badge: 'Pimpinan',
      userName: 'Kepala Sekolah',
      scope: 'Internal Sekolah + Gugus',
      canEditGlobalSettings: true,
      canManageUsers: true,
      allowedModules: ['generator-pbd', 'e-rkas', 'daftar-belanja', 'amprah-kwitansi', 'sibas-aset', 'surat-sekolah', 'kkg-kkks', 'sppd-sekolah', 'presensi-kegiatan']
    },
    {
      id: 'bendahara',
      name: 'Bendahara BOSP',
      badge: 'Keuangan',
      userName: 'Bendahara BOSP',
      scope: 'Internal Keuangan & Aset',
      canEditGlobalSettings: true,
      canManageUsers: false,
      allowedModules: ['generator-pbd', 'e-rkas', 'daftar-belanja', 'amprah-kwitansi', 'sibas-aset', 'sppd-sekolah', 'presensi-kegiatan']
    },
    {
      id: 'pengurus-barang',
      name: 'Pengurus Barang / Aset',
      badge: 'Sarpras',
      userName: 'Pengurus Barang / Aset',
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
      allowedModules: ['surat-sekolah', 'sibas-aset', 'kkg-kkks', 'sppd-sekolah', 'presensi-kegiatan']
    },
    {
      id: 'verifikator',
      name: 'Verifikator Dinas',
      badge: 'Pengawas',
      userName: 'Tim Verifikator Dinas',
      scope: 'Verifikasi PBD & e-RKAS',
      canEditGlobalSettings: false,
      canManageUsers: false,
      allowedModules: ['e-rkas', 'generator-pbd']
    },
    {
      id: 'pelatih',
      name: 'Pelatih / Pembina Kegiatan',
      badge: 'Pelatih',
      userName: 'Pelatih Kegiatan',
      scope: 'Hanya Presensi Kegiatan (Terisolasi dari Keuangan)',
      canEditGlobalSettings: false,
      canManageUsers: false,
      allowedModules: ['presensi-kegiatan']
    },
    {
      id: 'anggota-gugus',
      name: 'Anggota Gugus KKG/KKKS (Sekolah Lain)',
      badge: 'Terisolasi',
      userName: 'Anggota Gugus KKG/KKKS',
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

  function stripLegacyDemoSeedsOnce() {
    try {
      if (localStorage.getItem(DEMO_PURGE_FLAG) === '1') return;
      const raw = localStorage.getItem(LOCAL_DEMO_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.school && parsed.school.npsn === '10495762' && /SDN\s*039/i.test(parsed.school.namaSekolah || '')) {
          parsed.school = deepClone(DEFAULT_STATE.school);
          parsed.officials = deepClone(DEFAULT_STATE.officials);
          parsed.budget = deepClone(DEFAULT_STATE.budget);
        }
        if (parsed && Array.isArray(parsed.employees)) {
          const demoEmpIds = new Set(['emp-1', 'emp-2', 'emp-3', 'emp-4', 'emp-5']);
          const demoNames = new Set([
            'Drs. H. Ahmad Fauzi, M.Pd.',
            'Siti Rahmawati, S.Pd.',
            'Budi Santoso, S.Pd.',
            'Rina Marlina, S.Pd.SD',
            'Aqmar Pratama, S.Kom.'
          ]);
          parsed.employees = parsed.employees.filter((e) => !(e && demoEmpIds.has(e.id) && demoNames.has(e.nama)));
        }
        if (parsed && parsed.pipeline && Array.isArray(parsed.pipeline.transfers)) {
          const demoTrIds = new Set(['tr-init-1', 'tr-init-2', 'tr-init-3']);
          parsed.pipeline.transfers = parsed.pipeline.transfers.filter((t) => !(t && demoTrIds.has(t.id)));
        }
        localStorage.setItem(LOCAL_DEMO_KEY, JSON.stringify(parsed));
      }
      // Bersihkan sisa record demo bawaan di modul SPPD & PBD (tanpa menghapus data asli pengguna)
      const rawSppd = localStorage.getItem('simas_sppd_records_v1');
      if (rawSppd) {
        const arr = JSON.parse(rawSppd);
        if (Array.isArray(arr)) {
          const demoSppdIds = new Set(['sppd-2026-001', 'sppd-2026-002', 'sppd-2026-003']);
          const cleaned = arr.filter((r) => !(r && demoSppdIds.has(r.id)));
          localStorage.setItem('simas_sppd_records_v1', JSON.stringify(cleaned));
        }
      }
      localStorage.setItem(DEMO_PURGE_FLAG, '1');
    } catch { /* ignore */ }
  }

  function loadLocalDemo() {
    stripLegacyDemoSeedsOnce();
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

  function compressLogoDataUrl(dataUrl, maxChars) {
    const cap = maxChars || 18000;
    return new Promise((resolve) => {
      if (!dataUrl || typeof dataUrl !== 'string') return resolve('');
      const img = new Image();
      img.onload = () => {
        try {
          const origW = img.naturalWidth || img.width || 180;
          const origH = img.naturalHeight || img.height || 180;
          if (dataUrl.length <= cap && origW <= 240 && origH <= 240 && /^data:image\/(png|webp|jpeg|svg\+xml)/i.test(dataUrl)) {
            return resolve(dataUrl);
          }
          const dims = [180, 150, 128, 108, 92];
          let best = '';
          for (let i = 0; i < dims.length; i++) {
            const maxDim = dims[i];
            const scale = Math.min(1, maxDim / Math.max(origW, origH));
            const w = Math.max(1, Math.round(origW * scale));
            const h = Math.max(1, Math.round(origH * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);

            const webpQualities = [0.88, 0.78, 0.68];
            for (let q = 0; q < webpQualities.length; q++) {
              const out = canvas.toDataURL('image/webp', webpQualities[q]);
              if (out && out.indexOf('data:image/webp') === 0) {
                best = out;
                if (out.length <= cap) return resolve(out);
              }
            }
            const pngOut = canvas.toDataURL('image/png');
            if (!best || (pngOut && pngOut.length < best.length)) best = pngOut;
            if (pngOut && pngOut.length <= cap) return resolve(pngOut);

            ctx.fillStyle = '#ffffff';
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillRect(0, 0, w, h);
            const jpgOut = canvas.toDataURL('image/jpeg', 0.8);
            if (!best || (jpgOut && jpgOut.length < best.length)) best = jpgOut;
            if (jpgOut && jpgOut.length <= cap) return resolve(jpgOut);
          }
          resolve(best || dataUrl);
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  function compressLogoFile(file, maxChars) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('File gambar tidak ditemukan.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        compressLogoDataUrl(String(reader.result || ''), maxChars).then(resolve, () => resolve(String(reader.result || '')));
      };
      reader.readAsDataURL(file);
    });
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
        '{SINGKATAN}': s.singkatan || 'SEKOLAH',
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
        if (serverUser.role !== 'anggota-gugus' && serverUser.role !== 'pelatih' && serverUser.role !== 'verifikator' && serverUser.role !== 'pengurus-barang' && !srvAllowed.includes('sppd-sekolah')) {
          srvAllowed.push('sppd-sekolah');
        }
        if (serverUser.role !== 'anggota-gugus' && serverUser.role !== 'verifikator' && serverUser.role !== 'pengurus-barang' && !srvAllowed.includes('presensi-kegiatan')) {
          srvAllowed.push('presensi-kegiatan');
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
      if (section === 'school') {
        if (typeof nextVal.logoDataUrl === 'string' && nextVal.logoDataUrl.length > 22000) {
          nextVal.logoDataUrl = await compressLogoDataUrl(nextVal.logoDataUrl, 18000);
        }
        if (typeof nextVal.logoKananDataUrl === 'string' && nextVal.logoKananDataUrl.length > 22000) {
          nextVal.logoKananDataUrl = await compressLogoDataUrl(nextVal.logoKananDataUrl, 18000);
        }
        if (JSON.stringify(nextVal).length > 46000) {
          if (nextVal.logoDataUrl) nextVal.logoDataUrl = await compressLogoDataUrl(nextVal.logoDataUrl, 14000);
          if (nextVal.logoKananDataUrl) nextVal.logoKananDataUrl = await compressLogoDataUrl(nextVal.logoKananDataUrl, 14000);
        }
        try {
          if (Object.prototype.hasOwnProperty.call(patch, 'logoDataUrl')) {
            if (nextVal.logoDataUrl) localStorage.setItem('simas_school_logo_fallback_v1', nextVal.logoDataUrl);
            else localStorage.removeItem('simas_school_logo_fallback_v1');
          }
          if (Object.prototype.hasOwnProperty.call(patch, 'logoKananDataUrl')) {
            if (nextVal.logoKananDataUrl) localStorage.setItem('simas_school_logo_kanan_v1', nextVal.logoKananDataUrl);
            else localStorage.removeItem('simas_school_logo_kanan_v1');
            const rawSppdSet = localStorage.getItem('simas_sppd_settings_v1');
            if (rawSppdSet) {
              const parsedSet = JSON.parse(rawSppdSet);
              parsedSet.logoKananDataUrl = nextVal.logoKananDataUrl || '';
              localStorage.setItem('simas_sppd_settings_v1', JSON.stringify(parsedSet));
            }
          }
        } catch { /* ignore */ }
      }
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        const keyToSave = section === 'pipeline' ? 'pipeline_enabled' : section;
        let valToSave = section === 'pipeline' ? !!nextVal.enabled : nextVal;
        if (section === 'sppd' && JSON.stringify(valToSave).length > 46000) {
          const safeCopy = deepClone(valToSave);
          if (Array.isArray(safeCopy.records)) {
            safeCopy.records = safeCopy.records.map((r) => {
              if (!r || !Array.isArray(r.dokumentasi) || !r.dokumentasi.length) return r;
              const nr = Object.assign({}, r);
              nr.dokumentasi = r.dokumentasi.map((ph) => ({
                id: ph.id,
                kategori: ph.kategori,
                caption: ph.caption,
                tanggal: ph.tanggal,
                dataUrl: ''
              }));
              return nr;
            });
          }
          if (safeCopy.settings && typeof safeCopy.settings.logoKananDataUrl === 'string' && safeCopy.settings.logoKananDataUrl.length > 18000) {
            safeCopy.settings.logoKananDataUrl = await compressLogoDataUrl(safeCopy.settings.logoKananDataUrl, 15000);
          }
          valToSave = safeCopy;
        }
        await window.SIMAS_API.call('settings.saveSection', { section: keyToSave, value: valToSave });
      }
      currentState[section] = nextVal;
      if (window.SIMAS_API && window.SIMAS_API.isCloudMode()) {
        try {
          const cached = window.SIMAS_API.getCachedBoot();
          if (cached && cached.state) {
            cached.state[section] = deepClone(nextVal);
            window.SIMAS_API.saveSession(null, null, cached);
          }
        } catch { /* ignore */ }
      }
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

    purgeAllLocalSampleData(includeCsvRefs) {
      const keysToRemove = [
        LOCAL_DEMO_KEY,
        'simas_erkas_settings_v1',
        'simas_erkas_bku_rows_v1',
        'simas_amprah_custom_v1',
        'simas_amprah_docs_v1',
        'simas_amprah_doc_target_v1',
        'simas_amprah_active_month_v1',
        'simas_sppd_records_v1',
        'simas_sppd_settings_v1',
        'simas_sppd_active_id_v1',
        'simas_sppd_edit_id_v1',
        'simas_pbd_pra_arkas_v1',
        'simas_school_logo_fallback_v1',
        'simas_school_logo_kanan_v1'
      ];
      if (includeCsvRefs) {
        keysToRemove.push('simas_erkas_custom_ssh_v1', 'simas_erkas_custom_kegiatan_v1', 'simas_erkas_custom_rekening_v1', 'simas_erkas_custom_pajak_v1');
      }
      keysToRemove.forEach((k) => {
        try { localStorage.removeItem(k); } catch { /* ignore */ }
      });
      try {
        sessionStorage.removeItem('simas_erkas_kk_rows_v1');
        sessionStorage.removeItem('simas_bku_active_month_v1');
      } catch { /* ignore */ }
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

    compressLogoDataUrl,
    compressLogoFile,
    formatRupiah,
    getTotalPagu,
    previewNumber
  };
})();
