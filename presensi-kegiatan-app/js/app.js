/**
 * Presensi Kegiatan Online — Main Application Controller
 * 7 Modul Lengkap:
 * 1. Master Pelatih (+ Editor Paraf Digital)
 * 2. Master Peserta (+ Registrasi Wajah AI 128-D & Impor Massal)
 * 3. Jadwal Kegiatan (Fleksibel: Ekstrakurikuler, Pelatihan, Pembinaan, KKG, Sekolah)
 * 4. Daftar Hadir Pelatih (Paraf yang Ditempel dengan 1 Klik)
 * 5. Daftar Hadir Peserta (Scan Wajah AI Otomatis ✔ via Aplikasi Pelatih + Fallback Kamera/Manual)
 * 6. Dokumentasi Kegiatan (Kamera Langsung / Galeri + Stempel Waktu + Arsip Drive)
 * 7. Laporan Kegiatan Siap Print Out (Kop Resmi SIMAS + Paraf + Centang ✔ + Dokumentasi + Ekspor Excel)
 */
(function () {
  const API = window.PRESENSI_API;
  const FACE = window.FACE_ENGINE;
  const PARAF = window.PARAF_PAD;
  const RPT = window.REPORT_PRINT;

  const LOCAL_DATA_KEY = 'simas_presensi_local_data_v1';
  const THRESHOLD_KEY = 'simas_presensi_face_threshold_v1';
  const THEME_KEY = 'simas_presensi_theme_v1';

  const params = new URLSearchParams(location.search);
  const IS_EMBED_SIMAS = params.get('embed') === 'simas' && window.parent && window.parent !== window;

  if (IS_EMBED_SIMAS) {
    document.body.classList.add('embed-simas');
  }

  // =========================================================================
  // ICON SET (Consistent Stroke SVG Icons — UI/UX Pro Max)
  // =========================================================================
  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    pelatih: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 11 2 2 4-4"/></svg>',
    peserta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    jadwal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    paraf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    face: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="10" r="3"/><path d="M8 17c.8-2 2.2-3 4-3s3.2 1 4 3"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
  };

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', short: 'Beranda', icon: 'dashboard', group: 'Ringkasan' },
    { id: 'master-pelatih', label: '1. Master Pelatih', short: 'Pelatih', icon: 'pelatih', group: 'Master Data' },
    { id: 'master-peserta', label: '2. Master Peserta', short: 'Peserta', icon: 'peserta', group: 'Master Data' },
    { id: 'jadwal', label: '3. Jadwal Kegiatan', short: 'Jadwal', icon: 'jadwal', group: 'Operasional' },
    { id: 'hadir-pelatih', label: '4. Hadir Pelatih (Paraf)', short: 'Paraf', icon: 'paraf', group: 'Operasional' },
    { id: 'hadir-peserta', label: '5. Scan Wajah Peserta', short: 'Scan', icon: 'face', group: 'Operasional' },
    { id: 'dokumentasi', label: '6. Dokumentasi', short: 'Foto', icon: 'camera', group: 'Pelaporan' },
    { id: 'laporan', label: '7. Laporan & Cetak', short: 'Laporan', icon: 'print', group: 'Pelaporan' }
  ];

  // =========================================================================
  // STATE APLIKASI
  // =========================================================================
  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function nowTimeWib() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function initials(name) {
    const parts = String(name || 'PK').trim().split(/\s+/).filter(Boolean);
    return ((parts[0] ? parts[0][0] : 'P') + (parts[1] ? parts[1][0] : (parts[0] && parts[0][1]) || 'K')).toUpperCase();
  }

  const state = {
    mode: 'local', // 'online' | 'local'
    syncing: false,
    me: { username: 'lokal', nama: 'Pelatih / Admin', role: 'admin', roleName: 'Mode Lokal' },
    school: { namaSekolah: 'Sekolah / Instansi SIMAS Terpadu', kopBaris1: 'PEMERINTAH KABUPATEN / KOTA', kopBaris2: 'DINAS PENDIDIKAN', alamat: '', npsn: '', logoDataUrl: '', logoKananDataUrl: '' },
    officials: { kepalaSekolah: '', nipKepsek: '' },
    sdm: [],
    pelatih: [],
    peserta: [],
    jadwal: [],
    hadirPelatih: [],
    hadirPeserta: [],
    dokumentasi: []
  };

  const ui = {
    tab: params.get('tab') || 'dashboard',
    selectedJadwalId: '',
    searchPelatih: '',
    searchPeserta: '',
    filterKegiatanPeserta: '',
    searchJadwal: '',
    filterJenisJadwal: '',
    searchHadirPeserta: '',
    filterDokJadwal: '',
    // Laporan options
    rptMode: 'session', // 'session' | 'monthly'
    rptBulan: todayIso().slice(0, 7),
    rptJenis: '',
    rptPaper: 'F4',
    rptOrientation: 'portrait',
    rptKota: '',
    rptIncludeKop: true,
    rptIncludePelatih: true,
    rptIncludePeserta: true,
    rptIncludeProof: false,
    rptIncludeDok: true,
    rptIncludeTtd: true,
    rptShowParafSign: true,
    // Face scanner runtime
    faceThreshold: Number(localStorage.getItem(THRESHOLD_KEY) || 0.50),
    scanRunning: false,
    scanFacing: /Android|iPhone|iPad/i.test(navigator.userAgent) ? 'environment' : 'user',
    scanContinuous: true,
    scanSound: true,
    scanStream: null,
    scanTimer: null,
    scanBusy: false,
    scanCooldown: {},
    scanStableHits: {},
    scanLastBanner: null,
    // Enroll face modal runtime
    enrollStream: null,
    enrollFacing: 'user',
    enrollPhotoUrl: '',
    enrollDescriptorJson: '',
    // Dokumentasi upload runtime
    dokStampOn: true,
    // Daftar Akun Login Pelatih (khusus Admin / Kepala Sekolah di mode online)
    pelatihAccounts: [],
    accountsLoaded: false,
    accountsLoading: false
  };

  const KEGIATAN_PRESETS = [
    'Pramuka', 'Olahraga', 'Futsal', 'Seni Tari', 'Musik',
    'Keagamaan / Tahfidz', 'Akademik / OSN', 'Drumband',
    'TIK / Komputer', 'Bela Diri', 'PMR / UKS', 'Pelatihan / KKG'
  ];

  function splitTags(str) {
    return String(str || '')
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function renderTagBadges(str, fallback) {
    const tags = splitTags(str);
    if (!tags.length) return `<span class="badge badge-neutral">${esc(fallback || 'Umum')}</span>`;
    return `<div class="tag-row">${tags.map((t) => `<span class="badge badge-teal">${esc(t)}</span>`).join('')}</div>`;
  }

  function renderChipPicker(containerId, inputId) {
    const box = document.getElementById(containerId);
    const inp = document.getElementById(inputId);
    if (!box || !inp) return;
    const current = new Set(splitTags(inp.value).map((s) => s.toLowerCase()));
    box.innerHTML = KEGIATAN_PRESETS.map((k) => {
      const sel = current.has(k.toLowerCase());
      return `<button type="button" class="chip-opt ${sel ? 'selected' : ''}" data-chip-val="${esc(k)}" data-chip-for="${esc(inputId)}" data-chip-box="${esc(containerId)}">${sel ? '✔ ' : '+ '}${esc(k)}</button>`;
    }).join('');
  }

  function canManagePelatihAccounts() {
    return state.mode === 'online' && !!(state.me && (state.me.canManageUsers || state.me.role === 'admin' || state.me.role === 'kepsek'));
  }

  async function loadPelatihAccounts(force) {
    if (!canManagePelatihAccounts()) return;
    if (ui.accountsLoading) return;
    if (ui.accountsLoaded && !force) return;
    ui.accountsLoading = true;
    try {
      const allUsers = await API.call('users.list', force ? { _fresh: true } : {});
      ui.pelatihAccounts = (Array.isArray(allUsers) ? allUsers : []).filter((u) => u && u.role === 'pelatih');
      ui.accountsLoaded = true;
    } catch { /* ignore */ } finally {
      ui.accountsLoading = false;
      if (ui.tab === 'master-pelatih') renderMasterPelatih();
    }
  }

  function genRandomPass() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let s = 'Plt#';
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function copyLoginInfoWa(username, nama, password) {
    const appUrl = 'https://mardianto12mahato-mht.github.io/SIMAS-Terpadu/presensi-kegiatan-app/';
    const text = [
      `*Akun Login Pelatih — Presensi Kegiatan Online (${state.school.namaSekolah || 'SIMAS Terpadu'})*`,
      `Nama     : ${nama}`,
      `Username : ${username}`,
      password ? `Sandi    : ${password}` : `Sandi    : (gunakan sandi Anda / minta reset ke Admin)`,
      `Link Web : ${appUrl}`,
      `*(Bisa juga dipakai langsung di Aplikasi Android APK & Windows)*`
    ].join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`Info login @${username} disalin — siap tempel ke WhatsApp!`),
        () => prompt('Salin info login pelatih berikut (Ctrl+C):', text)
      );
    } else {
      prompt('Salin info login pelatih berikut (Ctrl+C):', text);
    }
  }

  // =========================================================================
  // DOM REFERENCES & HELPERS
  // =========================================================================
  const el = {
    loginGate: document.getElementById('loginGate'),
    loginForm: document.getElementById('loginForm'),
    loginUsername: document.getElementById('loginUsername'),
    loginPassword: document.getElementById('loginPassword'),
    loginRemember: document.getElementById('loginRemember'),
    loginError: document.getElementById('loginError'),
    btnLoginSubmit: document.getElementById('btnLoginSubmit'),
    loginServerInfo: document.getElementById('loginServerInfo'),
    btnOpenServerCfgFromLogin: document.getElementById('btnOpenServerCfgFromLogin'),
    btnEnterLocalDemo: document.getElementById('btnEnterLocalDemo'),
    sidebar: document.getElementById('sidebar'),
    sidebarNav: document.getElementById('sidebarNav'),
    sidebarSchoolName: document.getElementById('sidebarSchoolName'),
    mobileDrawerBackdrop: document.getElementById('mobileDrawerBackdrop'),
    mobileBottomNav: document.getElementById('mobileBottomNav'),
    btnOpenDrawer: document.getElementById('btnOpenDrawer'),
    userAvatar: document.getElementById('userAvatar'),
    userNameText: document.getElementById('userNameText'),
    userRoleText: document.getElementById('userRoleText'),
    btnSidebarServer: document.getElementById('btnSidebarServer'),
    btnSidebarLogout: document.getElementById('btnSidebarLogout'),
    topbarTitle: document.getElementById('topbarTitle'),
    topbarSub: document.getElementById('topbarSub'),
    btnInstallPwa: document.getElementById('btnInstallPwa'),
    btnSyncNow: document.getElementById('btnSyncNow'),
    syncDot: document.getElementById('syncDot'),
    syncLabel: document.getElementById('syncLabel'),
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    viewRoot: document.getElementById('viewRoot'),
    toast: document.getElementById('toast'),
    // Dialogs
    dlgPelatih: document.getElementById('dlgPelatih'),
    formPelatih: document.getElementById('formPelatih'),
    parafCanvas: document.getElementById('parafCanvas'),
    dlgPeserta: document.getElementById('dlgPeserta'),
    formPeserta: document.getElementById('formPeserta'),
    dlgBulkPeserta: document.getElementById('dlgBulkPeserta'),
    formBulkPeserta: document.getElementById('formBulkPeserta'),
    dlgJadwal: document.getElementById('dlgJadwal'),
    formJadwal: document.getElementById('formJadwal'),
    dlgServer: document.getElementById('dlgServer'),
    formServerCfg: document.getElementById('formServerCfg'),
    dlgAkunPelatih: document.getElementById('dlgAkunPelatih'),
    formAkunPelatih: document.getElementById('formAkunPelatih')
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = String(msg || '');
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 3200);
  }

  // Fallback light-dismiss untuk browser/WebView tanpa dukungan native <dialog closedby="any">
  function setupDialogLightDismissFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }
  setupDialogLightDismissFallback();

  // Inisialisasi Tema Terang / Gelap
  (function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  })();

  el.btnThemeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem(THEME_KEY, 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem(THEME_KEY, 'dark');
    }
  });

  // PWA Install Prompt
  let deferredPwaPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    if (!IS_EMBED_SIMAS) el.btnInstallPwa.classList.remove('hidden');
  });
  el.btnInstallPwa.addEventListener('click', async () => {
    if (!deferredPwaPrompt) return;
    deferredPwaPrompt.prompt();
    await deferredPwaPrompt.userChoice;
    deferredPwaPrompt = null;
    el.btnInstallPwa.classList.add('hidden');
  });

  if ('serviceWorker' in navigator && !window.AndroidBridge && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // =========================================================================
  // PERSISTENSI DATA (CLOUD GOOGLE SHEETS + LOCAL FALLBACK)
  // =========================================================================
  function saveLocalSnapshot() {
    if (state.mode === 'online') return;
    try {
      const payload = {
        school: state.school,
        officials: state.officials,
        pelatih: state.pelatih,
        peserta: state.peserta,
        jadwal: state.jadwal,
        hadirPelatih: state.hadirPelatih,
        hadirPeserta: state.hadirPeserta,
        dokumentasi: state.dokumentasi
      };
      localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(payload));
    } catch { /* ignore quota */ }
  }

  function loadLocalSnapshot() {
    try {
      const raw = localStorage.getItem(LOCAL_DATA_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.school) state.school = Object.assign({}, state.school, d.school);
      if (d.officials) state.officials = Object.assign({}, state.officials, d.officials);
      if (Array.isArray(d.pelatih)) state.pelatih = d.pelatih;
      if (Array.isArray(d.peserta)) state.peserta = d.peserta;
      if (Array.isArray(d.jadwal)) state.jadwal = d.jadwal;
      if (Array.isArray(d.hadirPelatih)) state.hadirPelatih = d.hadirPelatih;
      if (Array.isArray(d.hadirPeserta)) state.hadirPeserta = d.hadirPeserta;
      if (Array.isArray(d.dokumentasi)) state.dokumentasi = d.dokumentasi;
    } catch { /* ignore */ }
  }

  function hydrateBootData(boot) {
    if (!boot) return;
    if (boot.me) state.me = boot.me;
    if (boot.school) state.school = Object.assign({}, state.school, boot.school);
    if (boot.officials) state.officials = Object.assign({}, state.officials, boot.officials);
    if (Array.isArray(boot.sdm)) state.sdm = boot.sdm;
    if (Array.isArray(boot.pelatih)) state.pelatih = boot.pelatih;
    if (Array.isArray(boot.peserta)) state.peserta = boot.peserta;
    if (Array.isArray(boot.jadwal)) state.jadwal = boot.jadwal;
    if (Array.isArray(boot.hadirPelatih)) state.hadirPelatih = boot.hadirPelatih;
    if (Array.isArray(boot.hadirPeserta)) state.hadirPeserta = boot.hadirPeserta;
    if (Array.isArray(boot.dokumentasi)) state.dokumentasi = boot.dokumentasi;
    ensureDefaultSelectedJadwal();
  }

  function ensureDefaultSelectedJadwal() {
    if (ui.selectedJadwalId && state.jadwal.some((j) => j.id === ui.selectedJadwalId)) return;
    const today = todayIso();
    const sorted = state.jadwal.slice().sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')));
    const exactToday = sorted.find((j) => String(j.tanggal || '').slice(0, 10) === today);
    ui.selectedJadwalId = (exactToday && exactToday.id) || (sorted[0] && sorted[0].id) || '';
  }

  function setSyncVisual(status, text) {
    el.syncDot.classList.remove('online', 'syncing');
    if (status === 'online') el.syncDot.classList.add('online');
    else if (status === 'syncing') el.syncDot.classList.add('syncing');
    el.syncLabel.textContent = text;
  }

  async function syncFromCloud(fresh) {
    if (!API.isOnlineConfigured() || !API.getToken()) {
      state.mode = 'local';
      setSyncVisual('local', 'Mode Lokal');
      return false;
    }
    state.syncing = true;
    setSyncVisual('syncing', 'Menyinkronkan...');
    try {
      const boot = await API.call('presensi.boot', fresh ? { _fresh: true } : {});
      state.mode = 'online';
      hydrateBootData(boot);
      API.saveSession(null, boot.me, boot);
      setSyncVisual('online', `Online (${API.lastMs || 0} ms)`);
      renderChrome();
      renderActiveView();
      return true;
    } catch (err) {
      if (err && err.code === 'NOT_FOUND') {
        showToast('Backend GAS belum diperbarui ke Presensi.gs — berjalan sementara di Mode Lokal.');
        state.mode = 'local';
        setSyncVisual('local', 'Update GAS');
        loadLocalSnapshot();
        ensureDefaultSelectedJadwal();
        renderChrome();
        renderActiveView();
        return false;
      }
      if (err && err.code === 'AUTH_REQUIRED') {
        return false;
      }
      setSyncVisual('local', 'Offline / Gagal');
      showToast('Gagal sinkronisasi server: ' + ((err && err.message) || 'Cek koneksi'));
      return false;
    } finally {
      state.syncing = false;
    }
  }

  async function mutate(action, payload, localApplyFn, successMsg) {
    if (state.mode === 'online' && API.isOnlineConfigured() && API.getToken()) {
      setSyncVisual('syncing', 'Menyimpan...');
      try {
        const res = await API.call(action, payload);
        localApplyFn(res);
        setSyncVisual('online', `Tersimpan (${API.lastMs || 0} ms)`);
        if (successMsg) showToast(successMsg);
        return res;
      } catch (err) {
        setSyncVisual('online', 'Online');
        showToast('Gagal menyimpan ke server: ' + ((err && err.message) || 'Coba lagi'));
        throw err;
      }
    } else {
      const fake = localApplyFn(null);
      saveLocalSnapshot();
      if (successMsg) showToast(successMsg + ' (Lokal)');
      return fake;
    }
  }

  // =========================================================================
  // LOGIN GATE & BOOTSTRAP
  // =========================================================================
  function showLoginGate(msg) {
    if (IS_EMBED_SIMAS) return;
    el.loginGate.classList.remove('hidden');
    if (msg) {
      el.loginError.textContent = msg;
      el.loginError.classList.remove('hidden');
    } else {
      el.loginError.classList.add('hidden');
    }
    const u = API.getUrl();
    el.loginServerInfo.textContent = u ? 'Server: ' + u.slice(0, 34) + '…' : 'Belum terhubung server GAS';
    API.hangatkan();
    setTimeout(() => el.loginUsername.focus(), 60);
  }

  function hideLoginGate() {
    el.loginGate.classList.add('hidden');
  }

  API.onAuthExpired = (msg) => {
    if (IS_EMBED_SIMAS) {
      showToast('Sesi SIMAS berakhir. Silakan login ulang di SIMAS Terpadu.');
      return;
    }
    stopLiveScanner();
    showLoginGate(msg || 'Sesi login telah berakhir. Silakan masuk kembali.');
  };

  el.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    el.loginError.classList.add('hidden');
    el.btnLoginSubmit.disabled = true;
    try {
      const boot = await API.login(
        el.loginUsername.value.trim(),
        el.loginPassword.value,
        el.loginRemember.checked
      );
      state.mode = 'online';
      hydrateBootData(boot);
      el.loginPassword.value = '';
      hideLoginGate();
      setSyncVisual('online', `Online (${API.lastMs || 0} ms)`);
      renderChrome();
      renderActiveView();
      showToast(`Selamat datang, ${state.me.nama}!`);
    } catch (err) {
      el.loginError.textContent = (err && err.message) || 'Username atau kata sandi salah.';
      el.loginError.classList.remove('hidden');
    } finally {
      el.btnLoginSubmit.disabled = false;
    }
  });

  el.btnEnterLocalDemo.addEventListener('click', () => {
    API.setForceOffline(true);
    state.mode = 'local';
    state.me = { username: 'lokal', nama: 'Pelatih / Admin (Lokal)', role: 'admin', roleName: 'Mode Lokal' };
    loadLocalSnapshot();
    ensureDefaultSelectedJadwal();
    hideLoginGate();
    setSyncVisual('local', 'Mode Lokal');
    renderChrome();
    renderActiveView();
    showToast('Masuk ke Mode Lokal (tersimpan di perangkat ini).');
  });

  el.btnOpenServerCfgFromLogin.addEventListener('click', () => openServerDialog());
  el.btnSidebarServer.addEventListener('click', () => { closeDrawer(); openServerDialog(); });

  el.btnSidebarLogout.addEventListener('click', async () => {
    closeDrawer();
    stopLiveScanner();
    await API.logout();
    API.setForceOffline(false);
    state.mode = 'local';
    showToast('Anda telah keluar dengan aman.');
    if (API.isOnlineConfigured()) showLoginGate('');
  });

  el.btnSyncNow.addEventListener('click', () => {
    if (state.mode === 'online') {
      syncFromCloud(true).then((ok) => { if (ok) showToast('Data diperbarui dari Google Sheets!'); });
    } else {
      openServerDialog();
    }
  });

  // =========================================================================
  // CHROME (SIDEBAR, BOTTOM NAV, DRAWER, TOPBAR)
  // =========================================================================
  function closeDrawer() {
    el.sidebar.classList.remove('drawer-open');
    el.mobileDrawerBackdrop.classList.remove('open');
  }
  function openDrawer() {
    el.sidebar.classList.add('drawer-open');
    el.mobileDrawerBackdrop.classList.add('open');
  }
  el.btnOpenDrawer.addEventListener('click', openDrawer);
  el.mobileDrawerBackdrop.addEventListener('click', closeDrawer);

  function renderChrome() {
    el.sidebarSchoolName.textContent = state.school.namaSekolah || 'SIMAS Terpadu Online';
    el.userAvatar.textContent = initials(state.me.nama || state.me.username);
    el.userNameText.textContent = state.me.nama || state.me.username || 'Pelatih';
    el.userRoleText.textContent = state.mode === 'online'
      ? (state.me.roleName || state.me.role || 'Online')
      : 'Mode Lokal';

    const counts = {
      'master-pelatih': state.pelatih.length,
      'master-peserta': state.peserta.length,
      jadwal: state.jadwal.length,
      dokumentasi: state.dokumentasi.length
    };

    let lastGroup = '';
    el.sidebarNav.innerHTML = NAV_ITEMS.map((item) => {
      let header = '';
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        header = `<div class="nav-section-lbl">${esc(item.group)}</div>`;
      }
      const badge = counts[item.id] ? `<span class="nav-badge">${counts[item.id]}</span>` : '';
      return `${header}<button type="button" class="nav-btn ${ui.tab === item.id ? 'active' : ''}" data-nav-tab="${item.id}">
        ${ICONS[item.icon]}<span>${esc(item.label)}</span>${badge}
      </button>`;
    }).join('');

    const bottomTabs = [
      { id: 'dashboard', label: 'Beranda', icon: 'dashboard' },
      { id: 'jadwal', label: 'Jadwal', icon: 'jadwal' },
      { id: 'hadir-pelatih', label: 'Paraf', icon: 'paraf' },
      { id: 'hadir-peserta', label: 'Scan AI', icon: 'face' },
      { id: '__menu__', label: 'Lainnya', icon: 'more' }
    ];
    el.mobileBottomNav.innerHTML = bottomTabs.map((t) => {
      const active = t.id !== '__menu__'
        ? ui.tab === t.id
        : ['master-pelatih', 'master-peserta', 'dokumentasi', 'laporan'].includes(ui.tab);
      return `<button type="button" class="bnav-btn ${active ? 'active' : ''}" data-bnav="${t.id}">
        ${ICONS[t.icon]}<span>${esc(t.label)}</span>
      </button>`;
    }).join('');

    const cur = NAV_ITEMS.find((n) => n.id === ui.tab) || NAV_ITEMS[0];
    el.topbarTitle.textContent = cur.label;
    el.topbarSub.textContent = `${state.school.namaSekolah || 'SIMAS Terpadu'} • ${state.mode === 'online' ? 'Sinkron Google Sheets' : 'Penyimpanan Lokal'}`;
  }

  function switchTab(tabId, fromShell) {
    if (!NAV_ITEMS.some((n) => n.id === tabId)) tabId = 'dashboard';
    if (ui.tab === 'hadir-peserta' && tabId !== 'hadir-peserta') {
      stopLiveScanner();
    }
    ui.tab = tabId;
    closeDrawer();
    renderChrome();
    renderActiveView();
    if (IS_EMBED_SIMAS && !fromShell) {
      window.parent.postMessage({ source: 'SIMAS_MODULE_BRIDGE', type: 'PRESENSI_TAB_CHANGED', tab: tabId }, '*');
    }
  }

  el.sidebarNav.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-nav-tab]');
    if (btn) switchTab(btn.getAttribute('data-nav-tab'));
  });

  el.mobileBottomNav.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bnav]');
    if (!btn) return;
    const id = btn.getAttribute('data-bnav');
    if (id === '__menu__') openDrawer();
    else switchTab(id);
  });

  // =========================================================================
  // HELPERS UNTUK JADWAL & FILTER PESERTA
  // =========================================================================
  function getSelectedJadwal() {
    ensureDefaultSelectedJadwal();
    return state.jadwal.find((j) => j.id === ui.selectedJadwalId) || null;
  }

  function getPesertaForJadwal(jadwal) {
    if (!jadwal) return state.peserta.filter((p) => String(p.status_aktif) !== 'FALSE');
    const hadMap = {};
    state.hadirPeserta.forEach((h) => {
      if (h.jadwal_id === jadwal.id) hadMap[h.peserta_id] = true;
    });
    const target = String(jadwal.target_peserta || '').trim().toLowerCase();
    const targetTags = splitTags(target).map((s) => s.toLowerCase());
    return state.peserta.filter((p) => {
      if (hadMap[p.id]) return true;
      if (String(p.status_aktif) === 'FALSE') return false;
      if (!target || target === 'semua peserta' || target === 'semua') return true;
      const pTags = splitTags(p.kegiatan_utama).map((s) => s.toLowerCase());
      const kegFull = String(p.kegiatan_utama || '').toLowerCase();
      const kls = String(p.kelas_unit || '').toLowerCase();
      const jNama = String(jadwal.nama_kegiatan || '').toLowerCase();
      if (kls.includes(target)) return true;
      if (targetTags.some((t) => kegFull.includes(t))) return true;
      if (pTags.some((pt) => target.includes(pt) || jNama.includes(pt))) return true;
      return false;
    });
  }

  function renderJadwalSelector(selectId, labelText) {
    const sorted = state.jadwal.slice().sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')));
    return `
      <div class="field" style="flex:1;min-width:240px">
        <label for="${selectId}">${esc(labelText || 'Pilih Jadwal Kegiatan Aktif')}</label>
        <select id="${selectId}" data-change-jadwal="1">
          ${
            sorted.length === 0
              ? '<option value="">— Belum ada jadwal kegiatan (buat di menu Jadwal) —</option>'
              : sorted.map((j) => `
                  <option value="${esc(j.id)}" ${j.id === ui.selectedJadwalId ? 'selected' : ''}>
                    ${esc(RPT.formatTglIndo(j.tanggal))} • ${esc(j.nama_kegiatan)} (${esc(j.jam_mulai || '-')}–${esc(j.jam_selesai || '-')})
                  </option>`).join('')
          }
        </select>
      </div>
    `;
  }

  // =========================================================================
  // RENDER ACTIVE VIEW DISPATCHER
  // =========================================================================
  function renderActiveView() {
    switch (ui.tab) {
      case 'master-pelatih': renderMasterPelatih(); break;
      case 'master-peserta': renderMasterPeserta(); break;
      case 'jadwal': renderJadwal(); break;
      case 'hadir-pelatih': renderHadirPelatih(); break;
      case 'hadir-peserta': renderHadirPeserta(); break;
      case 'dokumentasi': renderDokumentasi(); break;
      case 'laporan': renderLaporan(); break;
      default: renderDashboard(); break;
    }
  }

  // =========================================================================
  // VIEW 0: DASHBOARD RINGKASAN
  // =========================================================================
  function renderDashboard() {
    const pelatihSiapParaf = state.pelatih.filter((p) => !!p.paraf_data_url).length;
    const pesertaSiapWajah = state.peserta.filter((p) => !!p.face_descriptor_json).length;
    const today = todayIso();
    const jadwalMendatang = state.jadwal
      .slice()
      .sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')))
      .slice(0, 6);

    el.viewRoot.innerHTML = `
      <section class="kpi-grid" aria-label="Ringkasan Data Presensi">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-lbl">Master Pelatih</span><span class="kpi-icon">${ICONS.pelatih}</span></div>
          <div class="kpi-val">${state.pelatih.length}</div>
          <div class="kpi-note">${pelatihSiapParaf} pelatih sudah punya Paraf Digital</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-lbl">Master Peserta</span><span class="kpi-icon">${ICONS.peserta}</span></div>
          <div class="kpi-val">${state.peserta.length}</div>
          <div class="kpi-note">${pesertaSiapWajah} peserta siap Scan Wajah AI</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-lbl">Jadwal Kegiatan</span><span class="kpi-icon">${ICONS.jadwal}</span></div>
          <div class="kpi-val">${state.jadwal.length}</div>
          <div class="kpi-note">${state.hadirPeserta.filter((h) => h.status_hadir === 'Hadir').length} total kehadiran ✔ tercatat</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-lbl">Dokumentasi</span><span class="kpi-icon">${ICONS.camera}</span></div>
          <div class="kpi-val">${state.dokumentasi.length}</div>
          <div class="kpi-note">Siap masuk Laporan Print Out resmi</div>
        </div>
      </section>

      <section class="quick-grid" aria-label="Aksi Cepat Pelatih">
        <button type="button" class="quick-tile" data-jump-tab="hadir-pelatih">
          <span class="quick-tile-ico">${ICONS.paraf}</span>
          <div>
            <div class="quick-tile-t">Tempel Paraf Pelatih</div>
            <div class="quick-tile-d">Daftar hadir pelatih 1 klik tempel paraf</div>
          </div>
        </button>
        <button type="button" class="quick-tile" data-jump-tab="hadir-peserta">
          <span class="quick-tile-ico">${ICONS.face}</span>
          <div>
            <div class="quick-tile-t">Scan Wajah Peserta AI</div>
            <div class="quick-tile-d">Kamera pelatih otomatis centang ✔ hadir</div>
          </div>
        </button>
        <button type="button" class="quick-tile" data-jump-tab="dokumentasi">
          <span class="quick-tile-ico">${ICONS.camera}</span>
          <div>
            <div class="quick-tile-t">Dokumentasi Kegiatan</div>
            <div class="quick-tile-d">Foto langsung dari kamera / galeri</div>
          </div>
        </button>
        <button type="button" class="quick-tile" data-jump-tab="laporan">
          <span class="quick-tile-ico">${ICONS.print}</span>
          <div>
            <div class="quick-tile-t">Cetak Laporan Kegiatan</div>
            <div class="quick-tile-d">Kop SIMAS + Paraf + ✔ + Foto siap print</div>
          </div>
        </button>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Jadwal Kegiatan Terbaru</h2>
            <p class="card-sub">Pilih jadwal untuk langsung menempel paraf pelatih, scan wajah peserta, atau mencetak laporan.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnDashAddJadwal">${ICONS.plus}<span>Tambah Jadwal</span></button>
        </div>
        ${
          jadwalMendatang.length === 0
            ? `<div class="alert-box alert-info">Belum ada jadwal kegiatan. Mulai dengan menambahkan <strong>1. Master Pelatih</strong>, <strong>2. Master Peserta</strong>, lalu buat <strong>3. Jadwal Kegiatan</strong>.</div>`
            : `<div class="table-wrap" tabindex="0" role="region" aria-labelledby="dashJadwalCap">
                <table class="data-table">
                  <caption id="dashJadwalCap">Daftar sesi kegiatan terbaru (${jadwalMendatang.length} jadwal)</caption>
                  <thead>
                    <tr>
                      <th>Tanggal &amp; Jam</th>
                      <th>Kegiatan &amp; Pelatih</th>
                      <th>Hadir Pelatih</th>
                      <th>Hadir Peserta</th>
                      <th>Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${jadwalMendatang.map((j) => {
                      const hpPlt = state.hadirPelatih.filter((h) => h.jadwal_id === j.id && h.status_hadir === 'Hadir');
                      const hpPsr = state.hadirPeserta.filter((h) => h.jadwal_id === j.id && h.status_hadir === 'Hadir');
                      const isToday = String(j.tanggal || '').slice(0, 10) === today;
                      return `<tr>
                        <td style="white-space:nowrap">
                          <strong>${esc(RPT.formatTglIndo(j.tanggal))}</strong>
                          ${isToday ? '<span class="badge badge-teal" style="margin-left:4px">Hari Ini</span>' : ''}
                          <div style="font-size:12px;color:var(--muted)" class="mono">${esc(j.jam_mulai || '-')} – ${esc(j.jam_selesai || '-')} WIB</div>
                        </td>
                        <td>
                          <strong>${esc(j.nama_kegiatan)}</strong>
                          <div style="font-size:12px;color:var(--muted)">${esc(j.jenis_kegiatan || '-')} • Pelatih: ${esc(j.pelatih_nama || '-')}</div>
                        </td>
                        <td>${hpPlt.length ? '<span class="badge badge-ok">✔ Paraf Tertempel</span>' : '<span class="badge badge-warn">Belum Paraf</span>'}</td>
                        <td><span class="badge badge-info">${hpPsr.length} Peserta ✔</span></td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap">
                            <button type="button" class="btn btn-sm btn-soft" data-open-jadwal-tab="hadir-pelatih" data-jid="${esc(j.id)}">Paraf</button>
                            <button type="button" class="btn btn-sm btn-primary" data-open-jadwal-tab="hadir-peserta" data-jid="${esc(j.id)}">Scan Wajah</button>
                            <button type="button" class="btn btn-sm" data-open-jadwal-tab="laporan" data-jid="${esc(j.id)}">Laporan</button>
                          </div>
                        </td>
                      </tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>`
        }
      </section>
    `;
  }

  // =========================================================================
  // VIEW 1: MASTER PELATIH KEGIATAN (+ PARAF DIGITAL)
  // =========================================================================
  function renderMasterPelatih() {
    if (canManagePelatihAccounts() && !ui.accountsLoaded && !ui.accountsLoading) {
      loadPelatihAccounts(false);
    }
    const q = ui.searchPelatih.trim().toLowerCase();
    const list = state.pelatih.filter((p) => {
      if (!q) return true;
      return `${p.nama} ${p.nip_nik} ${p.bidang} ${p.username_akun}`.toLowerCase().includes(q);
    });
    const isAdminOnline = canManagePelatihAccounts();
    const acctMap = {};
    ui.pelatihAccounts.forEach((u) => { acctMap[String(u.username || '').toLowerCase()] = u; });

    const accountsCardHtml = isAdminOnline
      ? `<section class="card">
          <div class="card-head">
            <div>
              <h2 class="card-title">Daftar Akun Login Pelatih (Android, Windows &amp; SIMAS)</h2>
              <p class="card-sub">Akun ber-role <strong>Pelatih / Pembina Kegiatan</strong> bisa login langsung di APK Android, Windows App, &amp; SIMAS Web (terisolasi dari keuangan BOSP).</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn btn-sm" id="btnReloadAkunPelatih">Segarkan Akun</button>
              <button type="button" class="btn btn-primary btn-sm" id="btnOpenBuatAkunPelatih">${ICONS.plus}<span>Buat Akun Pelatih</span></button>
            </div>
          </div>

          <div class="table-wrap" tabindex="0" role="region" aria-labelledby="capAkunPelatih">
            <table class="data-table">
              <caption id="capAkunPelatih">${ui.accountsLoading ? 'Memuat daftar akun pelatih dari server...' : `${ui.pelatihAccounts.length} akun login pelatih terdaftar online`}</caption>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Username Login</th>
                  <th>Nama Pelatih</th>
                  <th>Status Akun</th>
                  <th>Terakhir Masuk</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${
                  ui.accountsLoading
                    ? '<tr><td colspan="6" class="tc" style="padding:20px;color:var(--muted)">Memuat daftar akun pelatih...</td></tr>'
                    : ui.pelatihAccounts.length === 0
                      ? '<tr><td colspan="6" class="tc" style="padding:20px;color:var(--muted)">Belum ada akun pelatih. Klik <strong>Buat Akun Pelatih</strong> di atas.</td></tr>'
                      : ui.pelatihAccounts.map((u, i) => `<tr>
                          <td class="tc">${i + 1}</td>
                          <td><code class="mono" style="font-weight:700;color:var(--primary)">${esc(u.username)}</code></td>
                          <td><strong>${esc(u.nama)}</strong></td>
                          <td>${u.aktif ? '<span class="badge badge-ok">Aktif</span>' : '<span class="badge badge-danger">Nonaktif</span>'}</td>
                          <td class="mono" style="font-size:12px;color:var(--muted)">${esc(u.terakhir_masuk || 'Belum login')}</td>
                          <td>
                            <div style="display:flex;gap:6px;flex-wrap:wrap">
                              <button type="button" class="btn btn-sm btn-soft" data-copy-akun="${esc(u.username)}" data-copy-nama="${esc(u.nama)}">Salin Info WA</button>
                              <button type="button" class="btn btn-sm" data-reset-akun-plt="${esc(u.id)}" data-reset-nama="${esc(u.nama)}">Reset Sandi</button>
                              <button type="button" class="btn btn-sm ${u.aktif ? 'btn-danger' : 'btn-ok'}" data-toggle-akun-plt="${esc(u.id)}">${u.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
                            </div>
                          </td>
                        </tr>`).join('')
                }
              </tbody>
            </table>
          </div>
        </section>`
      : '';

    el.viewRoot.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">1. Master Pelatih / Pembina Multi-Kegiatan</h2>
            <p class="card-sub">Daftarkan pelatih (mendukung <strong>Multi-Kegiatan</strong>) beserta <strong>Paraf Digital</strong> agar di Daftar Hadir cukup 1 klik tempel paraf.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${isAdminOnline ? `<button type="button" class="btn btn-soft btn-sm" id="btnQuickAkunPelatih">+ Buat Akun Login</button>` : ''}
            ${state.sdm.length ? `<button type="button" class="btn btn-soft btn-sm" id="btnImportSdmPelatih">Tarik Master SDM (${state.sdm.length})</button>` : ''}
            <button type="button" class="btn btn-primary btn-sm" id="btnAddPelatih">${ICONS.plus}<span>Tambah Pelatih</span></button>
          </div>
        </div>

        <search class="toolbar-search" style="margin-bottom:14px">
          <div class="field" style="flex:1;min-width:220px">
            <label for="inSearchPelatih">Cari Pelatih</label>
            <input id="inSearchPelatih" type="search" value="${esc(ui.searchPelatih)}" placeholder="Cari nama, NIP, bidang multi-kegiatan, atau username..." />
          </div>
        </search>

        <div class="table-wrap" tabindex="0" role="region" aria-labelledby="capPelatih">
          <table class="data-table">
            <caption id="capPelatih">Menampilkan ${list.length} dari ${state.pelatih.length} pelatih kegiatan</caption>
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Pelatih &amp; NIP/ID</th>
                <th>Multi-Kegiatan Diampu</th>
                <th>Kontak &amp; Akun Login</th>
                <th>Paraf Digital (Tempel Klik)</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                list.length === 0
                  ? '<tr><td colspan="7" class="tc" style="padding:26px;color:var(--muted)">Belum ada data pelatih. Klik <strong>Tambah Pelatih</strong> untuk mulai.</td></tr>'
                  : list.map((p, idx) => {
                      const uname = String(p.username_akun || '').toLowerCase();
                      const linkedAcc = uname ? acctMap[uname] : null;
                      const isMe = uname && state.me && String(state.me.username || '').toLowerCase() === uname;
                      return `<tr>
                      <td class="tc">${idx + 1}</td>
                      <td>
                        <strong>${esc(p.nama)}</strong>
                        ${isMe ? '<span class="badge badge-ok" style="margin-left:4px">Anda</span>' : ''}
                        <div class="mono" style="font-size:12px;color:var(--muted)">${esc(p.nip_nik || '-')}</div>
                      </td>
                      <td>${renderTagBadges(p.bidang, 'Multi Kegiatan')}</td>
                      <td>
                        <div>${esc(p.telepon || '-')}</div>
                        ${
                          uname
                            ? `<div class="mono" style="font-size:11.5px;color:var(--primary)">@${esc(uname)} ${linkedAcc ? (linkedAcc.aktif ? '✔' : '(Nonaktif)') : ''}</div>`
                            : (isAdminOnline ? `<button type="button" class="btn btn-sm btn-soft" style="margin-top:4px" data-buat-akun-dari-plt="${esc(p.id)}">+ Buat Akun Login</button>` : '<span style="font-size:11.5px;color:var(--muted)">Belum ditautkan</span>')
                        }
                      </td>
                      <td>
                        ${
                          p.paraf_data_url
                            ? `<div class="paraf-preview-box"><img class="paraf-preview-img" src="${esc(p.paraf_data_url)}" alt="Paraf ${esc(p.nama)}" /></div>`
                            : '<span class="badge badge-warn">Belum ada paraf</span>'
                        }
                      </td>
                      <td>${String(p.status_aktif) === 'FALSE' ? '<span class="badge badge-neutral">Nonaktif</span>' : '<span class="badge badge-ok">Aktif</span>'}</td>
                      <td>
                        <div style="display:flex;gap:6px;flex-wrap:wrap">
                          <button type="button" class="btn btn-sm" data-edit-pelatih="${esc(p.id)}">Edit / Paraf</button>
                          <button type="button" class="btn btn-sm btn-danger" data-del-pelatih="${esc(p.id)}">Hapus</button>
                        </div>
                      </td>
                    </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </div>
      </section>
      ${accountsCardHtml}
    `;
  }

  // =========================================================================
  // VIEW 2: MASTER PESERTA KEGIATAN (+ WAJAH AI)
  // =========================================================================
  function renderMasterPeserta() {
    const q = ui.searchPeserta.trim().toLowerCase();
    const fk = ui.filterKegiatanPeserta;
    const tagPool = [];
    state.peserta.forEach((p) => splitTags(p.kegiatan_utama).forEach((t) => tagPool.push(t)));
    const kegiatanSet = Array.from(new Set(tagPool)).sort();

    const list = state.peserta.filter((p) => {
      const okQ = !q || `${p.nama} ${p.kode_peserta} ${p.kelas_unit} ${p.kegiatan_utama}`.toLowerCase().includes(q);
      const okK = !fk || splitTags(p.kegiatan_utama).some((t) => t.toLowerCase() === fk.toLowerCase());
      return okQ && okK;
    });

    el.viewRoot.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">2. Master Peserta Kegiatan (+ Registrasi Wajah AI)</h2>
            <p class="card-sub">Daftarkan peserta dan rekam foto wajah agar dikenali otomatis oleh kamera pelatih saat presensi.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-soft btn-sm" id="btnOpenBulkPeserta">Impor Massal (Excel/CSV)</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddPeserta">${ICONS.plus}<span>Tambah Peserta</span></button>
          </div>
        </div>

        <search class="toolbar-search" style="margin-bottom:14px">
          <div class="field" style="flex:1;min-width:210px">
            <label for="inSearchPeserta">Cari Peserta</label>
            <input id="inSearchPeserta" type="search" value="${esc(ui.searchPeserta)}" placeholder="Cari nama, NIS/kode, kelas, atau kegiatan..." />
          </div>
          <div class="field" style="min-width:190px">
            <label for="selFilterKegPeserta">Filter Kegiatan</label>
            <select id="selFilterKegPeserta">
              <option value="">Semua Kegiatan</option>
              ${kegiatanSet.map((k) => `<option value="${esc(k)}" ${fk === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}
            </select>
          </div>
        </search>

        <div class="table-wrap" tabindex="0" role="region" aria-labelledby="capPeserta">
          <table class="data-table">
            <caption id="capPeserta">Menampilkan ${list.length} dari ${state.peserta.length} peserta (${state.peserta.filter((p) => !!p.face_descriptor_json).length} wajah AI terdaftar)</caption>
            <thead>
              <tr>
                <th>No</th>
                <th>Peserta</th>
                <th>Kelas / Unit</th>
                <th>L/P</th>
                <th>Kegiatan</th>
                <th>Data Wajah AI</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                list.length === 0
                  ? '<tr><td colspan="7" class="tc" style="padding:26px;color:var(--muted)">Belum ada data peserta. Klik <strong>Tambah Peserta</strong> atau <strong>Impor Massal</strong>.</td></tr>'
                  : list.map((p, idx) => {
                      const hasAi = !!p.face_descriptor_json;
                      const avatar = p.foto_wajah_url
                        ? `<img class="thumb-face" src="${esc(p.foto_wajah_url)}" alt="${esc(p.nama)}" loading="lazy" />`
                        : `<div class="thumb-face-placeholder">${esc(initials(p.nama))}</div>`;
                      return `<tr>
                        <td class="tc">${idx + 1}</td>
                        <td>
                          <div class="cell-person">
                            ${avatar}
                            <div>
                              <strong>${esc(p.nama)}</strong>
                              <div class="mono" style="font-size:11.5px;color:var(--muted)">${esc(p.kode_peserta || '-')}</div>
                            </div>
                          </div>
                        </td>
                        <td>${esc(p.kelas_unit || '-')}</td>
                        <td class="tc">${esc(p.jenis_kelamin || 'L')}</td>
                        <td>${renderTagBadges(p.kegiatan_utama, 'Umum')}</td>
                        <td>
                          ${
                            hasAi
                              ? '<span class="badge badge-ok">✔ Wajah AI Siap</span>'
                              : (p.foto_wajah_url ? '<span class="badge badge-info">Foto Ada (Belum AI)</span>' : '<span class="badge badge-warn">Belum Rekam Wajah</span>')
                          }
                        </td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap">
                            <button type="button" class="btn btn-sm btn-soft" data-edit-peserta="${esc(p.id)}">${hasAi ? 'Edit' : 'Rekam Wajah'}</button>
                            <button type="button" class="btn btn-sm btn-danger" data-del-peserta="${esc(p.id)}">Hapus</button>
                          </div>
                        </td>
                      </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // VIEW 3: JADWAL KEGIATAN
  // =========================================================================
  function renderJadwal() {
    const q = ui.searchJadwal.trim().toLowerCase();
    const fj = ui.filterJenisJadwal;
    const list = state.jadwal
      .filter((j) => {
        const okQ = !q || `${j.nama_kegiatan} ${j.pelatih_nama} ${j.lokasi} ${j.materi}`.toLowerCase().includes(q);
        const okJ = !fj || String(j.jenis_kegiatan || '') === fj;
        return okQ && okJ;
      })
      .sort((a, b) => String(b.tanggal || '').localeCompare(String(a.tanggal || '')));

    el.viewRoot.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">3. Jadwal Kegiatan</h2>
            <p class="card-sub">Kelola sesi ekstrakurikuler, pelatihan, pembinaan, atau KKG lengkap dengan pelatih, waktu, lokasi, dan materi.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnAddJadwal">${ICONS.plus}<span>Buat Jadwal Baru</span></button>
        </div>

        <search class="toolbar-search" style="margin-bottom:14px">
          <div class="field" style="flex:1;min-width:210px">
            <label for="inSearchJadwal">Cari Jadwal</label>
            <input id="inSearchJadwal" type="search" value="${esc(ui.searchJadwal)}" placeholder="Cari kegiatan, pelatih, lokasi, atau materi..." />
          </div>
          <div class="field" style="min-width:190px">
            <label for="selFilterJenisJadwal">Kategori</label>
            <select id="selFilterJenisJadwal">
              <option value="">Semua Kategori</option>
              <option value="Ekstrakurikuler" ${fj === 'Ekstrakurikuler' ? 'selected' : ''}>Ekstrakurikuler</option>
              <option value="Pelatihan / Workshop" ${fj === 'Pelatihan / Workshop' ? 'selected' : ''}>Pelatihan / Workshop</option>
              <option value="Pembinaan Prestasi" ${fj === 'Pembinaan Prestasi' ? 'selected' : ''}>Pembinaan Prestasi</option>
              <option value="KKG / KKKS" ${fj === 'KKG / KKKS' ? 'selected' : ''}>KKG / KKKS</option>
              <option value="Kegiatan Sekolah" ${fj === 'Kegiatan Sekolah' ? 'selected' : ''}>Kegiatan Sekolah</option>
            </select>
          </div>
        </search>

        <div class="table-wrap" tabindex="0" role="region" aria-labelledby="capJadwal">
          <table class="data-table">
            <caption id="capJadwal">Menampilkan ${list.length} jadwal kegiatan</caption>
            <thead>
              <tr>
                <th>Hari / Tanggal &amp; Jam</th>
                <th>Kegiatan &amp; Materi</th>
                <th>Pelatih &amp; Lokasi</th>
                <th>Status</th>
                <th>Pintasan &amp; Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${
                list.length === 0
                  ? '<tr><td colspan="5" class="tc" style="padding:26px;color:var(--muted)">Belum ada jadwal kegiatan. Klik <strong>Buat Jadwal Baru</strong>.</td></tr>'
                  : list.map((j) => {
                      const stCls = j.status === 'Selesai' ? 'badge-ok' : (j.status === 'Berlangsung' ? 'badge-info' : 'badge-warn');
                      return `<tr>
                        <td style="white-space:nowrap">
                          <strong>${esc(RPT.formatHariTgl(j.tanggal))}</strong>
                          <div class="mono" style="font-size:12px;color:var(--muted)">${esc(j.jam_mulai || '-')} – ${esc(j.jam_selesai || '-')} WIB</div>
                        </td>
                        <td>
                          <span class="badge badge-teal" style="margin-bottom:3px">${esc(j.jenis_kegiatan || 'Kegiatan')}</span>
                          <div><strong>${esc(j.nama_kegiatan)}</strong></div>
                          <div style="font-size:12px;color:var(--muted)">${esc(j.materi || '—')}</div>
                        </td>
                        <td>
                          <div><strong>${esc(j.pelatih_nama || 'Belum dipilih')}</strong></div>
                          <div style="font-size:12px;color:var(--muted)">Lokasi: ${esc(j.lokasi || '-')} • Target: ${esc(j.target_peserta || 'Semua')}</div>
                        </td>
                        <td><span class="badge ${stCls}">${esc(j.status || 'Terjadwal')}</span></td>
                        <td>
                          <div style="display:flex;gap:5px;flex-wrap:wrap">
                            <button type="button" class="btn btn-sm btn-soft" data-open-jadwal-tab="hadir-pelatih" data-jid="${esc(j.id)}">Paraf</button>
                            <button type="button" class="btn btn-sm btn-primary" data-open-jadwal-tab="hadir-peserta" data-jid="${esc(j.id)}">Scan</button>
                            <button type="button" class="btn btn-sm" data-open-jadwal-tab="dokumentasi" data-jid="${esc(j.id)}">Foto</button>
                            <button type="button" class="btn btn-sm" data-edit-jadwal="${esc(j.id)}">Edit</button>
                            <button type="button" class="btn btn-sm btn-danger" data-del-jadwal="${esc(j.id)}">Hapus</button>
                          </div>
                        </td>
                      </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // VIEW 4: DAFTAR HADIR PELATIH (PARAF YANG DITEMPEL DENGAN KLIK)
  // =========================================================================
  function renderHadirPelatih() {
    const jadwal = getSelectedJadwal();
    const activePelatih = state.pelatih.filter((p) => String(p.status_aktif) !== 'FALSE');
    const recMap = {};
    if (jadwal) {
      state.hadirPelatih.forEach((h) => {
        if (h.jadwal_id === jadwal.id) recMap[h.pelatih_id] = h;
      });
    }

    // Urutkan akun pelatih yang sedang login & pelatih utama jadwal di posisi teratas
    const myUser = String((state.me && state.me.username) || '').toLowerCase();
    const sortedPelatih = activePelatih.slice().sort((a, b) => {
      const aMe = myUser && String(a.username_akun || '').toLowerCase() === myUser;
      const bMe = myUser && String(b.username_akun || '').toLowerCase() === myUser;
      if (aMe && !bMe) return -1;
      if (bMe && !aMe) return 1;
      if (jadwal && a.id === jadwal.pelatih_id) return -1;
      if (jadwal && b.id === jadwal.pelatih_id) return 1;
      return String(a.nama || '').localeCompare(String(b.nama || ''));
    });

    el.viewRoot.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">4. Daftar Hadir Pelatih (Paraf Tempel 1-Klik)</h2>
            <p class="card-sub">Klik tombol <strong>Tempel Paraf Pelatih</strong> untuk langsung menempelkan paraf digital pelatih beserta waktu WIB ke daftar hadir.</p>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-jump-tab="master-pelatih">Atur Paraf di Master Pelatih</button>
        </div>

        <div class="toolbar-search">
          ${renderJadwalSelector('selJadwalHadirPelatih', 'Pilih Jadwal Kegiatan')}
        </div>

        ${
          !jadwal
            ? '<div class="alert-box alert-warn" style="margin-top:14px">Buat jadwal kegiatan terlebih dahulu di menu <strong>3. Jadwal Kegiatan</strong>.</div>'
            : `<div style="margin-top:14px;padding:12px 14px;border-radius:var(--r-md);background:var(--surface-2);display:flex;flex-wrap:wrap;gap:14px;font-size:13px">
                <div><strong>Kegiatan:</strong> ${esc(jadwal.nama_kegiatan)}</div>
                <div><strong>Tanggal:</strong> ${esc(RPT.formatHariTgl(jadwal.tanggal))}</div>
                <div><strong>Jam:</strong> ${esc(jadwal.jam_mulai || '-')}–${esc(jadwal.jam_selesai || '-')} WIB</div>
                <div><strong>Lokasi:</strong> ${esc(jadwal.lokasi || '-')}</div>
              </div>`
        }
      </section>

      ${
        jadwal
          ? `<section class="pelatih-stamp-grid">
              ${
                sortedPelatih.length === 0
                  ? '<div class="card"><div class="alert-box alert-info">Belum ada data pelatih aktif. Tambahkan di menu <strong>1. Master Pelatih</strong>.</div></div>'
                  : sortedPelatih.map((p) => {
                      const rec = recMap[p.id];
                      const isMain = jadwal.pelatih_id === p.id;
                      const isMeCard = myUser && String(p.username_akun || '').toLowerCase() === myUser;
                      const stamped = !!(rec && rec.status_hadir === 'Hadir' && rec.paraf_data_url);
                      const hasMasterParaf = !!p.paraf_data_url;
                      return `
                        <article class="stamp-card ${stamped ? 'stamped' : ''}">
                          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
                            <div>
                              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                                <strong style="font-size:15px">${esc(p.nama)}</strong>
                                ${isMeCard ? '<span class="badge badge-ok">✔ Akun Anda</span>' : ''}
                                ${isMain ? '<span class="badge badge-teal">Pelatih Utama</span>' : ''}
                              </div>
                              <div style="font-size:12px;color:var(--muted)">${esc(p.bidang || '-')} ${p.nip_nik && p.nip_nik !== '-' ? '• ' + esc(p.nip_nik) : ''}</div>
                            </div>
                            ${
                              rec
                                ? `<span class="badge ${rec.status_hadir === 'Hadir' ? 'badge-ok' : 'badge-warn'}">${rec.status_hadir === 'Hadir' ? '✔ Hadir' : esc(rec.status_hadir)}</span>`
                                : '<span class="badge badge-neutral">Belum Presensi</span>'
                            }
                          </div>

                          <div class="stamp-area ${stamped ? 'stamped' : ''}">
                            ${
                              stamped
                                ? `<img class="stamp-seal-img" src="${esc(rec.paraf_data_url)}" alt="Paraf tertempel ${esc(p.nama)}" />
                                   <span class="stamp-meta-tag">✔ ${esc(rec.waktu_paraf || '')} WIB</span>`
                                : (rec && rec.status_hadir !== 'Hadir')
                                  ? `<div style="text-align:center;color:#b45309;font-weight:700;font-size:13px">Status: ${esc(rec.status_hadir)}<div style="font-size:11px;font-weight:500">${esc(rec.catatan || '')}</div></div>`
                                  : `<div style="text-align:center;color:#64748b;font-size:12.5px">
                                      ${hasMasterParaf ? 'Kolom Paraf Siap Ditempel' : 'Paraf belum dibuat di Master Pelatih'}
                                    </div>`
                            }
                          </div>

                          <div class="field">
                            <label for="mat_${esc(p.id)}">Ringkasan Materi / Catatan Pelatih</label>
                            <input id="mat_${esc(p.id)}" type="text" value="${esc((rec && rec.materi_ringkas) || jadwal.materi || '')}" placeholder="Materi yang disampaikan hari ini..." />
                          </div>

                          <div style="display:flex;gap:8px;flex-wrap:wrap">
                            <button type="button" class="btn ${stamped ? 'btn-ok' : 'btn-primary'}" style="flex:1" data-stamp-pelatih="${esc(p.id)}">
                              ${ICONS.paraf}<span>${stamped ? 'Perbarui / Tempel Ulang Paraf' : 'Tempel Paraf Pelatih (Klik)'}</span>
                            </button>
                            <button type="button" class="btn btn-sm" data-pelatih-status="${esc(p.id)}" data-st="Izin">Izin</button>
                            <button type="button" class="btn btn-sm" data-pelatih-status="${esc(p.id)}" data-st="Sakit">Sakit</button>
                            ${rec ? `<button type="button" class="btn btn-sm btn-danger" data-del-hadir-pelatih="${esc(rec.id)}" aria-label="Batalkan presensi pelatih">✕</button>` : ''}
                          </div>
                        </article>
                      `;
                    }).join('')
              }
            </section>`
          : ''
      }
    `;
  }

  // =========================================================================
  // VIEW 5: DAFTAR HADIR PESERTA (SCAN WAJAH AI ✔ VIA APLIKASI PELATIH)
  // =========================================================================
  function renderHadirPeserta() {
    const jadwal = getSelectedJadwal();
    const pesertaList = getPesertaForJadwal(jadwal);
    const hadirMap = {};
    if (jadwal) {
      state.hadirPeserta.forEach((h) => {
        if (h.jadwal_id === jadwal.id) hadirMap[h.peserta_id] = h;
      });
    }

    let cH = 0, cScan = 0, cI = 0, cS = 0, cA = 0;
    pesertaList.forEach((p) => {
      const h = hadirMap[p.id];
      if (!h) return;
      if (h.status_hadir === 'Hadir') {
        cH++;
        if (h.metode === 'scan_wajah') cScan++;
      } else if (h.status_hadir === 'Izin') cI++;
      else if (h.status_hadir === 'Sakit') cS++;
      else if (h.status_hadir === 'Alpa') cA++;
    });

    const enrolledCount = pesertaList.filter((p) => !!p.face_descriptor_json).length;
    const q = ui.searchHadirPeserta.trim().toLowerCase();
    const filteredPeserta = pesertaList.filter((p) => {
      if (!q) return true;
      return `${p.nama} ${p.kode_peserta} ${p.kelas_unit}`.toLowerCase().includes(q);
    });

    const aiInfo = FACE.getStatus();
    const aiBadge = aiInfo.ready
      ? `<span class="badge badge-ok">AI Siap (${enrolledCount} Wajah)</span>`
      : (aiInfo.status === 'loading'
        ? '<span class="badge badge-info">Memuat AI...</span>'
        : `<span class="badge badge-warn">AI Siaga (${enrolledCount} Wajah)</span>`);

    el.viewRoot.innerHTML = `
      <section class="card">
        <div class="toolbar-search">
          ${renderJadwalSelector('selJadwalHadirPeserta', 'Jadwal Kegiatan Aktif (Scan Wajah Peserta)')}
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <span class="badge badge-ok">✔ Hadir: ${cH}/${pesertaList.length}</span>
            <span class="badge badge-teal">Scan AI: ${cScan}</span>
            <span class="badge badge-warn">I: ${cI} • S: ${cS} • A: ${cA}</span>
          </div>
        </div>
      </section>

      ${
        !jadwal
          ? '<section class="card"><div class="alert-box alert-warn">Pilih atau buat jadwal kegiatan dulu di menu <strong>3. Jadwal Kegiatan</strong>.</div></section>'
          : `<div class="scan-layout">
              <!-- PANEL KIRI: KAMERA SCAN WAJAH AI (APLIKASI PELATIH) -->
              <section class="scanner-card">
                <div class="scanner-head">
                  <div>
                    <div style="font-family:var(--f-head);font-weight:800;font-size:14.5px">Kamera Scan Wajah AI (Pelatih)</div>
                    <div style="font-size:11.5px;color:#94a3b8" id="scanStatusText">
                      ${ui.scanRunning ? 'Arahkan kamera ke wajah peserta...' : 'Klik Mulai Scan Wajah untuk membuka kamera'}
                    </div>
                  </div>
                  <div id="scanAiBadge">${aiBadge}</div>
                </div>

                <div class="scanner-viewport">
                  <video id="scanVideo" class="${ui.scanFacing === 'user' ? 'mirrored' : ''}" playsinline muted></video>
                  <canvas id="scanOverlay"></canvas>
                  <div class="scanner-guide">
                    ${ui.scanRunning ? '<div class="scanner-line"></div>' : ''}
                  </div>
                  <div id="scanMatchBanner" class="scan-match-banner ${ui.scanLastBanner ? '' : 'hidden'}">
                    <div class="scan-check-circle">✔</div>
                    <div style="min-width:0">
                      <div style="font-weight:800;font-size:14px" id="scanBannerName">${esc(ui.scanLastBanner ? ui.scanLastBanner.nama : '')}</div>
                      <div style="font-size:11.5px;opacity:0.92" id="scanBannerSub">${esc(ui.scanLastBanner ? ui.scanLastBanner.sub : '')}</div>
                    </div>
                  </div>
                </div>

                <div class="scanner-controls">
                  <div class="scanner-btn-row">
                    <button type="button" class="btn ${ui.scanRunning ? 'btn-danger' : 'btn-primary'}" id="btnToggleScanner">
                      ${ICONS.face}<span>${ui.scanRunning ? 'Hentikan Kamera' : 'Mulai Scan Wajah AI'}</span>
                    </button>
                    <button type="button" class="btn" id="btnFlipScanCam">Balik Kamera</button>
                  </div>

                  <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:#cbd5e1">
                    <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer">
                      <input type="checkbox" id="chkScanContinuous" ${ui.scanContinuous ? 'checked' : ''} style="width:17px;height:17px;accent-color:#14b8a6" />
                      <span>Scan Beruntun Otomatis</span>
                    </label>
                    <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer">
                      <input type="checkbox" id="chkScanSound" ${ui.scanSound ? 'checked' : ''} style="width:17px;height:17px;accent-color:#14b8a6" />
                      <span>Suara Beep ✔</span>
                    </label>
                  </div>

                  <!-- Fallback Verifikasi Kamera Manual bila peserta belum mendaftarkan foto wajah AI -->
                  <div style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);display:grid;gap:8px">
                    <div style="font-size:11.5px;font-weight:700;color:#5eead4;text-transform:uppercase;letter-spacing:0.05em">
                      Fallback Cepat (Peserta Belum Rekam Wajah / Cahaya Redup)
                    </div>
                    <select id="selManualCamPeserta" style="min-height:42px;padding:8px 10px;border-radius:10px;background:#1e293b;border:1px solid rgba(255,255,255,0.18);color:#f8fafc">
                      <option value="">— Pilih nama peserta untuk foto &amp; centang ✔ —</option>
                      ${pesertaList.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)} (${esc(p.kelas_unit || '-')})${hadirMap[p.id] && hadirMap[p.id].status_hadir === 'Hadir' ? ' ✔' : ''}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-ok btn-sm" id="btnManualSnapMark">
                      ${ICONS.check}<span>Foto Kamera &amp; Centang ✔ Hadir</span>
                    </button>
                  </div>
                </div>
              </section>

              <!-- PANEL KANAN: DAFTAR HADIR PESERTA REAL-TIME -->
              <section class="card">
                <div class="card-head">
                  <div>
                    <h2 class="card-title">Daftar Hadir Peserta (${cH} / ${pesertaList.length} ✔)</h2>
                    <p class="card-sub">Peserta yang wajahnya berhasil discan otomatis bertanda centang hijau ✔.</p>
                  </div>
                  <button type="button" class="btn btn-sm btn-soft" id="btnMarkAllHadir">Centang Hadir Semua</button>
                </div>

                <search class="toolbar-search" style="margin-bottom:12px">
                  <div class="field" style="flex:1">
                    <label for="inSearchHadirPeserta">Cari Peserta</label>
                    <input id="inSearchHadirPeserta" type="search" value="${esc(ui.searchHadirPeserta)}" placeholder="Ketik nama / kelas peserta..." />
                  </div>
                </search>

                <div class="table-wrap" tabindex="0" role="region" aria-labelledby="capHadirPeserta">
                  <table class="data-table">
                    <caption id="capHadirPeserta">Daftar hadir sesi ${esc(jadwal.nama_kegiatan)}</caption>
                    <thead>
                      <tr>
                        <th>Peserta</th>
                        <th>Status Kehadiran</th>
                        <th>Ubah Cepat (H/I/S/A)</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${
                        filteredPeserta.length === 0
                          ? '<tr><td colspan="3" class="tc" style="padding:24px;color:var(--muted)">Belum ada peserta untuk jadwal ini.</td></tr>'
                          : filteredPeserta.map((p) => {
                              const h = hadirMap[p.id];
                              const st = h ? h.status_hadir : '';
                              const thumb = (h && h.foto_bukti_url) || p.foto_wajah_url;
                              const avatar = thumb
                                ? `<img class="thumb-face" src="${esc(thumb)}" alt="${esc(p.nama)}" loading="lazy" />`
                                : `<div class="thumb-face-placeholder">${esc(initials(p.nama))}</div>`;
                              const stDisplay = st === 'Hadir'
                                ? `<span class="check-pill-hadir">✔ Hadir</span>
                                   <div style="font-size:11px;color:var(--muted);margin-top:2px">
                                     ${h.metode === 'scan_wajah' ? `Scan Wajah AI (${esc(h.skor_wajah || '-')}% )` : (h.metode === 'verifikasi_kamera' ? 'Verifikasi Kamera' : 'Manual')} • ${esc(h.waktu_hadir || '')}
                                   </div>`
                                : st
                                  ? `<span class="badge ${st === 'Alpa' ? 'badge-danger' : 'badge-warn'}">${esc(st)}</span>`
                                  : '<span class="badge badge-neutral">Belum Hadir</span>';
                              return `<tr>
                                <td>
                                  <div class="cell-person">
                                    ${avatar}
                                    <div>
                                      <strong>${esc(p.nama)}</strong>
                                      <div style="font-size:11.5px;color:var(--muted)">${esc(p.kelas_unit || '-')} • ${p.face_descriptor_json ? 'Wajah AI ✔' : 'Belum Rekam Wajah'}</div>
                                    </div>
                                  </div>
                                </td>
                                <td>${stDisplay}</td>
                                <td>
                                  <div class="status-btn-group">
                                    <button type="button" class="st-mini ${st === 'Hadir' ? 'active-H' : ''}" data-quick-peserta="${esc(p.id)}" data-st="Hadir" title="Tandai Hadir">✔</button>
                                    <button type="button" class="st-mini ${st === 'Izin' ? 'active-I' : ''}" data-quick-peserta="${esc(p.id)}" data-st="Izin" title="Izin">I</button>
                                    <button type="button" class="st-mini ${st === 'Sakit' ? 'active-S' : ''}" data-quick-peserta="${esc(p.id)}" data-st="Sakit" title="Sakit">S</button>
                                    <button type="button" class="st-mini ${st === 'Alpa' ? 'active-A' : ''}" data-quick-peserta="${esc(p.id)}" data-st="Alpa" title="Alpa">A</button>
                                  </div>
                                </td>
                              </tr>`;
                            }).join('')
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            </div>`
      }
    `;

    // Jika scanner sedang aktif, pasang ulang stream ke elemen video yang baru dirender
    if (ui.scanRunning && ui.scanStream) {
      const v = document.getElementById('scanVideo');
      if (v) {
        v.srcObject = ui.scanStream;
        v.play().catch(() => {});
      }
    }
  }

  // =========================================================================
  // LIVE FACE RECOGNITION SCANNER LOOP
  // =========================================================================
  async function startLiveScanner() {
    const jadwal = getSelectedJadwal();
    if (!jadwal) return showToast('Pilih jadwal kegiatan terlebih dahulu.');
    const videoEl = document.getElementById('scanVideo');
    const statusEl = document.getElementById('scanStatusText');
    const badgeEl = document.getElementById('scanAiBadge');
    if (!videoEl) return;

    try {
      if (statusEl) statusEl.textContent = 'Membuka kamera perangkat...';
      ui.scanStream = await FACE.startCamera(videoEl, ui.scanFacing);
      ui.scanRunning = true;
      renderHadirPeserta();

      const status2 = document.getElementById('scanStatusText');
      const badge2 = document.getElementById('scanAiBadge');
      const aiReady = await FACE.ensureReady((msg) => {
        if (status2) status2.textContent = msg;
      });

      const pesertaList = getPesertaForJadwal(jadwal);
      const enrolled = pesertaList
        .map((p) => ({
          id: p.id,
          nama: p.nama,
          kode_peserta: p.kode_peserta,
          kelas_unit: p.kelas_unit,
          _desc: FACE.parseDescriptor(p.face_descriptor_json)
        }))
        .filter((x) => !!x._desc);

      if (badge2) {
        badge2.innerHTML = aiReady
          ? `<span class="badge badge-ok">AI Aktif (${enrolled.length} Wajah)</span>`
          : '<span class="badge badge-warn">Mode Kamera Fallback</span>';
      }
      if (status2) {
        status2.textContent = aiReady
          ? (enrolled.length ? `Mendeteksi otomatis (${enrolled.length} wajah terdaftar)...` : 'AI aktif, tapi belum ada wajah terdaftar di Master Peserta.')
          : 'Model AI offline — gunakan tombol Foto Kamera & Centang ✔ di bawah.';
      }

      if (aiReady && enrolled.length > 0) {
        runScannerLoop(enrolled);
      }
    } catch (err) {
      stopLiveScanner();
      showToast((err && err.message) || 'Tidak dapat membuka kamera.');
    }
  }

  function stopLiveScanner() {
    ui.scanRunning = false;
    if (ui.scanTimer) {
      clearTimeout(ui.scanTimer);
      ui.scanTimer = null;
    }
    const v = document.getElementById('scanVideo');
    FACE.stopCamera(ui.scanStream, v);
    ui.scanStream = null;
    ui.scanBusy = false;
    ui.scanStableHits = {};
  }

  function runScannerLoop(enrolled) {
    if (!ui.scanRunning) return;
    ui.scanTimer = setTimeout(async () => {
      if (!ui.scanRunning) return;
      const videoEl = document.getElementById('scanVideo');
      const canvasEl = document.getElementById('scanOverlay');
      if (!videoEl || !canvasEl || videoEl.readyState < 2) {
        return runScannerLoop(enrolled);
      }

      if (!ui.scanBusy) {
        ui.scanBusy = true;
        try {
          const results = await FACE.detectAndMatchFrame(videoEl, enrolled, ui.faceThreshold);
          drawScannerOverlay(videoEl, canvasEl, results);
          await processScanMatches(videoEl, results);
        } finally {
          ui.scanBusy = false;
        }
      }
      if (ui.scanRunning) runScannerLoop(enrolled);
    }, 340);
  }

  function drawScannerOverlay(videoEl, canvasEl, results) {
    const w = videoEl.videoWidth || 640;
    const h = videoEl.videoHeight || 480;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const mirror = ui.scanFacing === 'user';
    results.forEach((res) => {
      const bx = mirror ? (w - res.box.x - res.box.width) : res.box.x;
      const by = res.box.y;
      const bw = res.box.width;
      const bh = res.box.height;

      const color = res.matched ? '#10b981' : '#f59e0b';
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.strokeRect(bx, by, bw, bh);

      const label = res.matched
        ? `✔ ${res.peserta.nama} (${res.confidencePct}%)`
        : 'Wajah Belum Dikenal';
      ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(label).width + 18;
      const ly = Math.max(28, by - 8);
      ctx.fillStyle = color;
      ctx.fillRect(bx, ly - 24, tw, 26);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, bx + 9, ly - 6);
    });
  }

  async function processScanMatches(videoEl, results) {
    const jadwal = getSelectedJadwal();
    if (!jadwal) return;
    const now = Date.now();

    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      if (!r.matched || !r.peserta) continue;
      const pid = r.peserta.id;

      // Cooldown anti duplikat 8 detik per peserta
      if (ui.scanCooldown[pid] && now - ui.scanCooldown[pid] < 8000) continue;

      // Butuh 2 frame konsisten atau skor >= 68% agar bebas salah deteksi
      ui.scanStableHits[pid] = (ui.scanStableHits[pid] || 0) + 1;
      if (ui.scanStableHits[pid] < 2 && r.confidencePct < 68) continue;

      ui.scanCooldown[pid] = now;
      ui.scanStableHits[pid] = 0;

      const alreadyHadir = state.hadirPeserta.some((h) => h.jadwal_id === jadwal.id && h.peserta_id === pid && h.status_hadir === 'Hadir');
      if (alreadyHadir) {
        showScanBanner(r.peserta.nama, `Sudah tercatat ✔ Hadir (Kecocokan ${r.confidencePct}%)`);
        if (ui.scanSound) FACE.playSuccessChime();
        continue;
      }

      const proofUrl = FACE.captureVideoSnapshot(videoEl, {
        maxDim: 260,
        maxChars: 24000,
        mirror: ui.scanFacing === 'user',
        stampLines: [`✔ ${r.peserta.nama} (${r.confidencePct}%)`, `${RPT.formatTglIndo(jadwal.tanggal)} ${nowTimeWib()} WIB`]
      });

      if (ui.scanSound) FACE.playSuccessChime();
      FACE.vibrateSuccess();
      showScanBanner(r.peserta.nama, `✔ HADIR TERCATAT • Scan Wajah AI ${r.confidencePct}%`);

      await markPesertaAttendance(jadwal, r.peserta, {
        status_hadir: 'Hadir',
        metode: 'scan_wajah',
        skor_wajah: String(r.confidencePct),
        foto_bukti_url: proofUrl
      }, true);

      if (!ui.scanContinuous) {
        stopLiveScanner();
        renderHadirPeserta();
        break;
      }
    }
  }

  function showScanBanner(nama, sub) {
    ui.scanLastBanner = { nama, sub };
    const box = document.getElementById('scanMatchBanner');
    const nEl = document.getElementById('scanBannerName');
    const sEl = document.getElementById('scanBannerSub');
    if (box && nEl && sEl) {
      nEl.textContent = nama;
      sEl.textContent = sub;
      box.classList.remove('hidden');
    }
  }

  async function markPesertaAttendance(jadwal, peserta, extra, silentRender) {
    const payload = {
      jadwal_id: jadwal.id,
      peserta_id: peserta.id,
      kode_peserta: peserta.kode_peserta || '',
      peserta_nama: peserta.nama,
      kelas_unit: peserta.kelas_unit || '',
      tanggal: jadwal.tanggal || todayIso(),
      waktu_hadir: nowTimeWib(),
      status_hadir: (extra && extra.status_hadir) || 'Hadir',
      metode: (extra && extra.metode) || 'manual',
      skor_wajah: (extra && extra.skor_wajah) || '',
      foto_bukti_url: (extra && extra.foto_bukti_url) || '',
      pelatih_verifikasi: state.me.nama || state.me.username || 'Pelatih',
      catatan: (extra && extra.catatan) || ''
    };

    await mutate(
      'presensi.hadirPeserta.mark',
      payload,
      (srv) => {
        const rec = srv || Object.assign({ id: 'hps-' + Date.now() }, payload);
        const idx = state.hadirPeserta.findIndex((h) => h.jadwal_id === jadwal.id && h.peserta_id === peserta.id);
        if (idx >= 0) state.hadirPeserta[idx] = rec;
        else state.hadirPeserta.push(rec);
        return rec;
      },
      `${peserta.nama}: ${payload.status_hadir === 'Hadir' ? '✔ Hadir' : payload.status_hadir}`
    );

    renderHadirPeserta();
  }

  // =========================================================================
  // VIEW 6: DOKUMENTASI KEGIATAN
  // =========================================================================
  function renderDokumentasi() {
    const jadwal = getSelectedJadwal();
    const list = state.dokumentasi
      .filter((d) => !ui.filterDokJadwal || d.jadwal_id === ui.filterDokJadwal)
      .slice()
      .sort((a, b) => String(b.updated_at || b.tanggal || '').localeCompare(String(a.updated_at || a.tanggal || '')));

    const jMap = {};
    state.jadwal.forEach((j) => { jMap[j.id] = j; });

    el.viewRoot.innerHTML = `
      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">6. Dokumentasi Kegiatan</h2>
            <p class="card-sub">Ambil foto langsung dari kamera HP/laptop atau pilih dari galeri. Otomatis terlampir di Laporan Kegiatan siap cetak.</p>
          </div>
        </div>

        <form id="formAddDok" style="display:grid;gap:12px">
          <div class="form-grid-3">
            ${renderJadwalSelector('selJadwalDok', 'Tautkan ke Jadwal Kegiatan')}
            <div class="field">
              <label for="dokJudul">Judul / Keterangan Singkat Foto</label>
              <input id="dokJudul" type="text" placeholder="Contoh: Sesi Pemanasan &amp; Latihan Baris-Berbaris" required />
            </div>
            <div class="field">
              <label for="dokKategori">Kategori Foto</label>
              <select id="dokKategori">
                <option value="Pembukaan">Pembukaan / Apel</option>
                <option value="Pelaksanaan" selected>Pelaksanaan / Praktik</option>
                <option value="Scan Wajah / Presensi">Presensi &amp; Pembinaan</option>
                <option value="Penutupan">Penutupan &amp; Foto Bersama</option>
              </select>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <label class="btn btn-primary" style="cursor:pointer">
              ${ICONS.camera}<span>Ambil Foto Kamera Langsung</span>
              <input type="file" id="inputDokCamera" accept="image/*" capture="environment" class="visually-hidden" />
            </label>
            <label class="btn btn-soft" style="cursor:pointer">
              ${ICONS.plus}<span>Pilih Foto dari Galeri (Bisa Banyak)</span>
              <input type="file" id="inputDokGallery" accept="image/*" multiple class="visually-hidden" />
            </label>
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:600;cursor:pointer">
              <input type="checkbox" id="chkDokStamp" ${ui.dokStampOn ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary)" />
              <span>Beri stempel tanggal, jam &amp; nama kegiatan pada foto</span>
            </label>
          </div>
        </form>
      </section>

      <section class="card">
        <div class="card-head">
          <div>
            <h2 class="card-title">Galeri Dokumentasi (${list.length} Foto)</h2>
            <p class="card-sub">Foto tersimpan ringan agar cepat dimuat &amp; dicetak, serta diarsipkan ke folder Google Drive SIMAS (mode online).</p>
          </div>
          <div class="field" style="min-width:220px">
            <label for="selFilterDokJadwal" class="visually-hidden">Filter Jadwal Dokumentasi</label>
            <select id="selFilterDokJadwal">
              <option value="">Tampilkan Semua Jadwal</option>
              ${state.jadwal.map((j) => `<option value="${esc(j.id)}" ${ui.filterDokJadwal === j.id ? 'selected' : ''}>${esc(RPT.formatTglIndo(j.tanggal))} — ${esc(j.nama_kegiatan)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${
          list.length === 0
            ? '<div class="alert-box alert-info">Belum ada foto dokumentasi kegiatan. Ambil foto dari kamera atau pilih dari galeri di atas.</div>'
            : `<div class="dok-grid">
                ${list.map((d) => {
                  const jdw = jMap[d.jadwal_id];
                  return `<article class="dok-card">
                    <img class="dok-card-img" src="${esc(d.foto_url)}" alt="${esc(d.judul)}" loading="lazy" />
                    <div class="dok-card-body">
                      <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
                        <span class="badge badge-teal">${esc(d.kategori || 'Pelaksanaan')}</span>
                        <span class="mono" style="font-size:11px;color:var(--muted)">${esc(RPT.formatTglIndo(d.tanggal))}</span>
                      </div>
                      <h3 class="dok-card-title">${esc(d.judul)}</h3>
                      <div class="dok-card-meta">${jdw ? esc(jdw.nama_kegiatan) : 'Kegiatan Umum'} • ${esc(d.waktu_ambil || '')}</div>
                      <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap">
                        ${d.drive_url ? `<a class="btn btn-sm btn-soft" href="${esc(d.drive_url)}" target="_blank" rel="noopener">Drive HD</a>` : ''}
                        <button type="button" class="btn btn-sm btn-danger" style="margin-left:auto" data-del-dok="${esc(d.id)}">Hapus</button>
                      </div>
                    </div>
                  </article>`;
                }).join('')}
              </div>`
        }
      </section>
    `;
  }

  async function handleDokFiles(files) {
    const fileArr = Array.from(files || []);
    if (!fileArr.length) return;
    const jadwal = getSelectedJadwal();
    const judulInput = document.getElementById('dokJudul');
    const katInput = document.getElementById('dokKategori');
    const baseJudul = (judulInput && judulInput.value.trim()) || (jadwal ? jadwal.nama_kegiatan : 'Dokumentasi Kegiatan');
    const kategori = (katInput && katInput.value) || 'Pelaksanaan';
    const tanggal = (jadwal && jadwal.tanggal) || todayIso();

    showToast(`Memproses ${fileArr.length} foto dokumentasi...`);
    for (let i = 0; i < fileArr.length; i++) {
      const f = fileArr[i];
      const waktu = nowTimeWib();
      const stampLines = ui.dokStampOn
        ? [
            `${baseJudul} (${kategori})`,
            `${state.school.namaSekolah || 'SIMAS Terpadu'} • ${RPT.formatTglIndo(tanggal)} ${waktu} WIB`
          ]
        : null;
      const resImg = await FACE.compressFilePhoto(f, { maxDim: 680, maxChars: 37000, keepHd: state.mode === 'online', stampLines });
      const judul = fileArr.length > 1 ? `${baseJudul} #${i + 1}` : baseJudul;
      const payload = {
        jadwal_id: jadwal ? jadwal.id : '',
        judul: judul,
        kategori: kategori,
        tanggal: tanggal,
        waktu_ambil: waktu,
        keterangan: jadwal ? `${jadwal.nama_kegiatan} — ${jadwal.lokasi || ''}` : '',
        foto_url: resImg.inlineUrl,
        foto_hd_url: resImg.hdUrl
      };
      await mutate(
        'presensi.dokumentasi.add',
        payload,
        (srv) => {
          const rec = srv || Object.assign({ id: 'dok-' + Date.now() + '-' + i, drive_url: '', diunggah_oleh: state.me.nama, updated_at: todayIso() }, payload);
          delete rec.foto_hd_url;
          state.dokumentasi.unshift(rec);
          return rec;
        },
        i === fileArr.length - 1 ? `${fileArr.length} foto dokumentasi tersimpan!` : ''
      );
    }
    renderChrome();
    renderDokumentasi();
  }

  // =========================================================================
  // VIEW 7: LAPORAN KEGIATAN SIAP PRINT OUT (CETAK)
  // =========================================================================
  function renderLaporan() {
    ensureDefaultSelectedJadwal();
    const opts = {
      jadwalId: ui.selectedJadwalId,
      bulan: ui.rptBulan,
      jenisKegiatan: ui.rptJenis,
      kotaCetak: ui.rptKota,
      includeKop: ui.rptIncludeKop,
      includePelatih: ui.rptIncludePelatih,
      includePeserta: ui.rptIncludePeserta,
      includeProofThumb: ui.rptIncludeProof,
      includeDok: ui.rptIncludeDok,
      includeTtd: ui.rptIncludeTtd,
      showParafSign: ui.rptShowParafSign
    };

    const reportHtml = ui.rptMode === 'monthly'
      ? RPT.buildMonthlyReportHtml(state, opts)
      : RPT.buildSessionReportHtml(state, opts);

    el.viewRoot.innerHTML = `
      <section class="card no-print">
        <div class="card-head">
          <div>
            <h2 class="card-title">7. Laporan Kegiatan Siap Print Out (Cetak)</h2>
            <p class="card-sub">Kop Resmi, Logo Sekolah, dan Kepala Sekolah ditarik otomatis dari Pengaturan Terpusat SIMAS Terpadu.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-soft" id="btnExportReportCsv">Ekspor Excel (.csv)</button>
            <button type="button" class="btn btn-primary" id="btnPrintReport">${ICONS.print}<span>Cetak / Simpan PDF</span></button>
          </div>
        </div>

        <div class="report-controls">
          <div class="form-grid-3">
            <div class="field">
              <label for="selRptMode">Jenis Laporan</label>
              <select id="selRptMode">
                <option value="session" ${ui.rptMode === 'session' ? 'selected' : ''}>Laporan Lengkap Per Pertemuan</option>
                <option value="monthly" ${ui.rptMode === 'monthly' ? 'selected' : ''}>Rekapitulasi Bulanan / Periode</option>
              </select>
            </div>

            ${
              ui.rptMode === 'session'
                ? renderJadwalSelector('selJadwalRpt', 'Pilih Jadwal Pertemuan')
                : `<div class="field">
                    <label for="inRptBulan">Periode Bulan</label>
                    <input id="inRptBulan" type="month" value="${esc(ui.rptBulan)}" />
                  </div>`
            }

            <div class="field">
              <label for="selRptPaper">Ukuran Kertas &amp; Orientasi</label>
              <div style="display:flex;gap:6px">
                <select id="selRptPaper" style="flex:1">
                  <option value="F4" ${ui.rptPaper === 'F4' ? 'selected' : ''}>F4 / Folio</option>
                  <option value="A4" ${ui.rptPaper === 'A4' ? 'selected' : ''}>A4</option>
                </select>
                <select id="selRptOrient" style="flex:1">
                  <option value="portrait" ${ui.rptOrientation === 'portrait' ? 'selected' : ''}>Portrait</option>
                  <option value="landscape" ${ui.rptOrientation === 'landscape' ? 'selected' : ''}>Landscape</option>
                </select>
              </div>
            </div>
          </div>

          <div class="report-checks">
            <label><input type="checkbox" data-rpt-chk="rptIncludeKop" ${ui.rptIncludeKop ? 'checked' : ''} /> Kop Surat Resmi SIMAS</label>
            <label><input type="checkbox" data-rpt-chk="rptIncludePelatih" ${ui.rptIncludePelatih ? 'checked' : ''} /> Daftar Hadir &amp; Paraf Pelatih</label>
            <label><input type="checkbox" data-rpt-chk="rptIncludePeserta" ${ui.rptIncludePeserta ? 'checked' : ''} /> Daftar Hadir Peserta (✔)</label>
            ${ui.rptMode === 'session' ? `<label><input type="checkbox" data-rpt-chk="rptIncludeProof" ${ui.rptIncludeProof ? 'checked' : ''} /> Thumbnail Bukti Scan Wajah</label>` : ''}
            <label><input type="checkbox" data-rpt-chk="rptIncludeDok" ${ui.rptIncludeDok ? 'checked' : ''} /> Lampiran Foto Dokumentasi</label>
            <label><input type="checkbox" data-rpt-chk="rptIncludeTtd" ${ui.rptIncludeTtd ? 'checked' : ''} /> Blok Pengesahan (Tanda Tangan)</label>
            ${ui.rptMode === 'session' ? `<label><input type="checkbox" data-rpt-chk="rptShowParafSign" ${ui.rptShowParafSign ? 'checked' : ''} /> Tampilkan Paraf di TTD Pelatih</label>` : ''}
          </div>
        </div>
      </section>

      <section class="report-paper-stage" id="reportPreviewStage">
        ${reportHtml}
      </section>
    `;
  }

  function exportReportCsv() {
    const jadwal = getSelectedJadwal();
    const rows = [['No', 'Tanggal', 'Kegiatan', 'Kode Peserta', 'Nama Peserta', 'Kelas/Unit', 'L/P', 'Status', 'Metode', 'Skor Wajah (%)', 'Waktu Hadir', 'Verifikator']];
    const targetRecords = ui.rptMode === 'session' && jadwal
      ? state.hadirPeserta.filter((h) => h.jadwal_id === jadwal.id)
      : state.hadirPeserta.filter((h) => !ui.rptBulan || String(h.tanggal || '').startsWith(ui.rptBulan));

    const jMap = {};
    state.jadwal.forEach((j) => { jMap[j.id] = j; });
    const pMap = {};
    state.peserta.forEach((p) => { pMap[p.id] = p; });

    targetRecords.forEach((h, idx) => {
      const j = jMap[h.jadwal_id] || {};
      const p = pMap[h.peserta_id] || {};
      rows.push([
        idx + 1,
        h.tanggal || j.tanggal || '',
        j.nama_kegiatan || '',
        h.kode_peserta || p.kode_peserta || '',
        h.peserta_nama || p.nama || '',
        h.kelas_unit || p.kelas_unit || '',
        p.jenis_kelamin || '',
        h.status_hadir || '',
        h.metode || '',
        h.skor_wajah || '',
        h.waktu_hadir || '',
        h.pelatih_verifikasi || ''
      ]);
    });

    const fname = ui.rptMode === 'session' && jadwal
      ? `Presensi_${String(jadwal.nama_kegiatan || 'Kegiatan').replace(/[^a-zA-Z0-9]+/g, '_')}_${jadwal.tanggal || todayIso()}.csv`
      : `Rekap_Presensi_${ui.rptBulan || 'Semua'}.csv`;
    RPT.downloadCsv(fname, rows);
    showToast('Rekap Excel (.csv) berhasil diunduh!');
  }

  // =========================================================================
  // DIALOG 1: PELATIH & PARAF PAD
  // =========================================================================
  let parafPadInst = null;

  function openPelatihDialog(pelatihId) {
    const item = pelatihId ? state.pelatih.find((p) => p.id === pelatihId) : null;
    document.getElementById('dlgPelatihTitle').textContent = item ? 'Edit Pelatih & Paraf Digital' : 'Tambah Pelatih Kegiatan';
    document.getElementById('pltId').value = item ? item.id : '';
    document.getElementById('pltNama').value = item ? (item.nama || '') : '';
    document.getElementById('pltNip').value = item ? (item.nip_nik || '') : '';
    document.getElementById('pltBidang').value = item ? (item.bidang || '') : '';
    document.getElementById('pltTelp').value = item ? (item.telepon || '') : '';
    document.getElementById('pltUser').value = item ? (item.username_akun || '') : '';
    document.getElementById('pltStatus').value = item && String(item.status_aktif) === 'FALSE' ? 'FALSE' : 'TRUE';
    document.getElementById('pltCatatan').value = item ? (item.catatan || '') : '';
    renderChipPicker('pltMultiChips', 'pltBidang');

    el.dlgPelatih.showModal();
    if (!parafPadInst) {
      parafPadInst = PARAF.create(el.parafCanvas, { color: '#0f172a', lineWidth: 2.8 });
    }
    setTimeout(() => {
      parafPadInst.resize();
      parafPadInst.loadDataUrl(item ? (item.paraf_data_url || '') : '');
    }, 40);
  }

  document.getElementById('btnParafUndo').addEventListener('click', () => { if (parafPadInst) parafPadInst.undo(); });
  document.getElementById('btnParafClear').addEventListener('click', () => { if (parafPadInst) parafPadInst.clear(); });
  document.getElementById('selParafColor').addEventListener('change', (e) => { if (parafPadInst) parafPadInst.setColor(e.target.value); });
  document.getElementById('inputParafUpload').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file || !parafPadInst) return;
    try {
      const cleanPng = await PARAF.processUpload(file, true);
      await parafPadInst.loadDataUrl(cleanPng);
      showToast('Gambar paraf berhasil dimuat & dibersihkan latarnya!');
    } catch (err) {
      showToast((err && err.message) || 'Gagal memproses gambar paraf.');
    }
  });

  el.formPelatih.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSavePelatih');
    btn.disabled = true;
    try {
      const id = document.getElementById('pltId').value.trim();
      const payload = {
        nama: document.getElementById('pltNama').value.trim(),
        nip_nik: document.getElementById('pltNip').value.trim() || '-',
        bidang: document.getElementById('pltBidang').value.trim() || 'Ekstrakurikuler',
        telepon: document.getElementById('pltTelp').value.trim(),
        username_akun: document.getElementById('pltUser').value.trim().toLowerCase(),
        status_aktif: document.getElementById('pltStatus').value,
        paraf_data_url: parafPadInst ? parafPadInst.toTrimmedDataUrl(280, 120) : '',
        catatan: document.getElementById('pltCatatan').value.trim()
      };
      if (id) payload.id = id;
      await mutate(
        'presensi.pelatih.save',
        payload,
        (srv) => {
          const rec = srv || Object.assign({}, payload, { id: id || ('plt-' + Date.now()), updated_at: todayIso() });
          const idx = state.pelatih.findIndex((p) => p.id === rec.id);
          if (idx >= 0) state.pelatih[idx] = rec;
          else state.pelatih.push(rec);
          return rec;
        },
        'Data pelatih & paraf tersimpan!'
      );
      el.dlgPelatih.close();
      renderChrome();
      renderActiveView();
    } finally {
      btn.disabled = false;
    }
  });

  // =========================================================================
  // DIALOG 2: PESERTA & REGISTRASI WAJAH AI
  // =========================================================================
  function stopEnrollCamera() {
    const v = document.getElementById('enrollVideo');
    FACE.stopCamera(ui.enrollStream, v);
    ui.enrollStream = null;
    if (v) v.classList.add('hidden');
    document.getElementById('btnEnrollSnap').classList.add('hidden');
    document.getElementById('btnEnrollFlip').classList.add('hidden');
  }

  function updateEnrollPreviewUi() {
    const img = document.getElementById('enrollPreviewImg');
    const empty = document.getElementById('enrollEmptyState');
    const clr = document.getElementById('btnEnrollClear');
    const st = document.getElementById('enrollAiStatus');
    if (ui.enrollPhotoUrl) {
      img.src = ui.enrollPhotoUrl;
      img.classList.remove('hidden');
      empty.classList.add('hidden');
      clr.classList.remove('hidden');
      st.classList.remove('hidden', 'alert-warn', 'alert-info', 'alert-ok');
      if (ui.enrollDescriptorJson) {
        st.classList.add('alert-ok');
        st.textContent = '✔ Vektor Wajah AI (128 titik) berhasil terekam dan siap untuk Scan Wajah otomatis!';
      } else {
        st.classList.add('alert-warn');
        st.textContent = 'Foto wajah tersimpan, namun vektor AI belum terekstrak (cek koneksi internet / pencahayaan wajah).';
      }
    } else {
      img.classList.add('hidden');
      empty.classList.remove('hidden');
      clr.classList.add('hidden');
      st.classList.add('hidden');
    }
  }

  function openPesertaDialog(pesertaId) {
    stopEnrollCamera();
    const item = pesertaId ? state.peserta.find((p) => p.id === pesertaId) : null;
    document.getElementById('dlgPesertaTitle').textContent = item ? 'Edit Peserta & Wajah AI' : 'Tambah Peserta Kegiatan';
    document.getElementById('psrId').value = item ? item.id : '';
    document.getElementById('psrNama').value = item ? (item.nama || '') : '';
    document.getElementById('psrKode').value = item ? (item.kode_peserta || '') : '';
    document.getElementById('psrKelas').value = item ? (item.kelas_unit || '') : '';
    document.getElementById('psrJk').value = item && item.jenis_kelamin === 'P' ? 'P' : 'L';
    document.getElementById('psrStatus').value = item && String(item.status_aktif) === 'FALSE' ? 'FALSE' : 'TRUE';
    document.getElementById('psrKegiatan').value = item ? (item.kegiatan_utama || '') : '';
    document.getElementById('psrTelp').value = item ? (item.telepon_wali || '') : '';
    renderChipPicker('psrMultiChips', 'psrKegiatan');
    ui.enrollPhotoUrl = item ? (item.foto_wajah_url || '') : '';
    ui.enrollDescriptorJson = item ? (item.face_descriptor_json || '') : '';
    updateEnrollPreviewUi();
    el.dlgPeserta.showModal();
  }

  el.dlgPeserta.addEventListener('close', stopEnrollCamera);

  document.getElementById('btnEnrollStartCam').addEventListener('click', async () => {
    const v = document.getElementById('enrollVideo');
    const st = document.getElementById('enrollAiStatus');
    try {
      stopEnrollCamera();
      document.getElementById('enrollPreviewImg').classList.add('hidden');
      document.getElementById('enrollEmptyState').classList.add('hidden');
      v.classList.remove('hidden');
      ui.enrollStream = await FACE.startCamera(v, ui.enrollFacing);
      document.getElementById('btnEnrollSnap').classList.remove('hidden');
      document.getElementById('btnEnrollFlip').classList.remove('hidden');
      st.className = 'alert-box alert-info';
      st.textContent = 'Posisikan wajah peserta menghadap kamera lalu klik "Ambil & Rekam Wajah AI".';
      FACE.ensureReady();
    } catch (err) {
      showToast((err && err.message) || 'Kamera tidak tersedia.');
      updateEnrollPreviewUi();
    }
  });

  document.getElementById('btnEnrollFlip').addEventListener('click', () => {
    ui.enrollFacing = ui.enrollFacing === 'user' ? 'environment' : 'user';
    document.getElementById('btnEnrollStartCam').click();
  });

  document.getElementById('btnEnrollSnap').addEventListener('click', async () => {
    const v = document.getElementById('enrollVideo');
    const st = document.getElementById('enrollAiStatus');
    st.className = 'alert-box alert-info';
    st.textContent = 'Menganalisis wajah dengan AI...';
    const res = await FACE.extractSingleFace(v);
    if (res.ok) {
      ui.enrollPhotoUrl = res.croppedFaceDataUrl;
      ui.enrollDescriptorJson = JSON.stringify(res.descriptor);
      FACE.playSuccessChime();
      showToast(`Wajah AI terekam (skor deteksi ${res.score}%)!`);
    } else {
      ui.enrollPhotoUrl = FACE.captureVideoSnapshot(v, { maxDim: 240, maxChars: 24000 });
      ui.enrollDescriptorJson = '';
      showToast(res.message);
    }
    stopEnrollCamera();
    updateEnrollPreviewUi();
  });

  document.getElementById('inputEnrollPhoto').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    stopEnrollCamera();
    const st = document.getElementById('enrollAiStatus');
    st.className = 'alert-box alert-info';
    st.textContent = 'Memproses foto & mengekstrak fitur wajah AI...';
    try {
      const comp = await FACE.compressFilePhoto(file, { maxDim: 520, maxChars: 28000 });
      const res = await FACE.extractSingleFace(comp.img);
      if (res.ok) {
        ui.enrollPhotoUrl = res.croppedFaceDataUrl;
        ui.enrollDescriptorJson = JSON.stringify(res.descriptor);
        showToast('Foto & Wajah AI berhasil terekam!');
      } else {
        ui.enrollPhotoUrl = comp.inlineUrl;
        ui.enrollDescriptorJson = '';
        showToast(res.message);
      }
      updateEnrollPreviewUi();
    } catch (err) {
      showToast((err && err.message) || 'Gagal memproses foto.');
    }
  });

  document.getElementById('btnEnrollClear').addEventListener('click', () => {
    stopEnrollCamera();
    ui.enrollPhotoUrl = '';
    ui.enrollDescriptorJson = '';
    updateEnrollPreviewUi();
  });

  el.formPeserta.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSavePeserta');
    btn.disabled = true;
    try {
      const id = document.getElementById('psrId').value.trim();
      const payload = {
        nama: document.getElementById('psrNama').value.trim(),
        kode_peserta: document.getElementById('psrKode').value.trim(),
        kelas_unit: document.getElementById('psrKelas').value.trim(),
        jenis_kelamin: document.getElementById('psrJk').value,
        status_aktif: document.getElementById('psrStatus').value,
        kegiatan_utama: document.getElementById('psrKegiatan').value.trim(),
        telepon_wali: document.getElementById('psrTelp').value.trim(),
        foto_wajah_url: ui.enrollPhotoUrl,
        face_descriptor_json: ui.enrollDescriptorJson
      };
      if (id) payload.id = id;
      await mutate(
        'presensi.peserta.save',
        payload,
        (srv) => {
          const genId = id || ('psr-' + Date.now());
          const rec = srv || Object.assign({}, payload, { id: genId, kode_peserta: payload.kode_peserta || ('P-' + String(genId).slice(-4)), updated_at: todayIso() });
          const idx = state.peserta.findIndex((p) => p.id === rec.id);
          if (idx >= 0) state.peserta[idx] = rec;
          else state.peserta.push(rec);
          return rec;
        },
        'Data peserta tersimpan!'
      );
      el.dlgPeserta.close();
      renderChrome();
      renderActiveView();
    } finally {
      btn.disabled = false;
    }
  });

  // =========================================================================
  // DIALOG 3: IMPOR MASSAL PESERTA
  // =========================================================================
  el.formBulkPeserta.addEventListener('submit', async (e) => {
    e.preventDefault();
    const defKeg = document.getElementById('bulkKegiatanDefault').value.trim();
    const raw = document.getElementById('bulkText').value.trim();
    if (!raw) return;
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const items = lines.map((line) => {
      const cols = line.includes('\t') ? line.split('\t') : line.split(',');
      return {
        nama: (cols[0] || '').trim(),
        kelas_unit: (cols[1] || '').trim(),
        jenis_kelamin: (cols[2] || 'L').trim().toUpperCase().startsWith('P') ? 'P' : 'L',
        kode_peserta: (cols[3] || '').trim(),
        kegiatan_utama: (cols[4] || defKeg).trim()
      };
    }).filter((x) => !!x.nama);

    if (!items.length) return showToast('Format baris peserta tidak valid.');
    const btn = document.getElementById('btnSubmitBulk');
    btn.disabled = true;
    try {
      await mutate(
        'presensi.peserta.importBulk',
        { items },
        (srv) => {
          const added = (srv && srv.items) || items.map((it, i) => Object.assign({
            id: 'psr-' + Date.now() + '-' + i,
            kode_peserta: it.kode_peserta || ('P-' + String(Date.now() + i).slice(-4)),
            status_aktif: 'TRUE',
            foto_wajah_url: '',
            face_descriptor_json: ''
          }, it));
          state.peserta = state.peserta.concat(added);
          return added;
        },
        `${items.length} peserta berhasil diimpor!`
      );
      document.getElementById('bulkText').value = '';
      el.dlgBulkPeserta.close();
      renderChrome();
      renderActiveView();
    } finally {
      btn.disabled = false;
    }
  });

  // =========================================================================
  // DIALOG 4: JADWAL KEGIATAN
  // =========================================================================
  function openJadwalDialog(jadwalId) {
    const item = jadwalId ? state.jadwal.find((j) => j.id === jadwalId) : null;
    document.getElementById('dlgJadwalTitle').textContent = item ? 'Edit Jadwal Kegiatan' : 'Buat Jadwal Kegiatan Baru';
    document.getElementById('jdwId').value = item ? item.id : '';
    document.getElementById('jdwNama').value = item ? (item.nama_kegiatan || '') : '';
    document.getElementById('jdwJenis').value = item ? (item.jenis_kegiatan || 'Ekstrakurikuler') : 'Ekstrakurikuler';
    document.getElementById('jdwTanggal').value = item ? String(item.tanggal || todayIso()).slice(0, 10) : todayIso();
    document.getElementById('jdwMulai').value = item ? (item.jam_mulai || '14:00') : '14:00';
    document.getElementById('jdwSelesai').value = item ? (item.jam_selesai || '16:00') : '16:00';
    document.getElementById('jdwLokasi').value = item ? (item.lokasi || '') : '';
    document.getElementById('jdwTarget').value = item ? (item.target_peserta || 'Semua Peserta') : 'Semua Peserta';
    document.getElementById('jdwStatus').value = item ? (item.status || 'Terjadwal') : 'Terjadwal';
    document.getElementById('jdwMateri').value = item ? (item.materi || '') : '';

    const selPlt = document.getElementById('jdwPelatih');
    selPlt.innerHTML = '<option value="">— Pilih Pelatih Utama —</option>' +
      state.pelatih.map((p) => `<option value="${esc(p.id)}" ${item && item.pelatih_id === p.id ? 'selected' : ''}>${esc(p.nama)} (${esc(p.bidang || '-')})</option>`).join('');

    el.dlgJadwal.showModal();
  }

  el.formJadwal.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSaveJadwal');
    btn.disabled = true;
    try {
      const id = document.getElementById('jdwId').value.trim();
      const pelatihId = document.getElementById('jdwPelatih').value;
      const plt = state.pelatih.find((p) => p.id === pelatihId);
      const payload = {
        nama_kegiatan: document.getElementById('jdwNama').value.trim(),
        jenis_kegiatan: document.getElementById('jdwJenis').value,
        tanggal: document.getElementById('jdwTanggal').value || todayIso(),
        jam_mulai: document.getElementById('jdwMulai').value || '14:00',
        jam_selesai: document.getElementById('jdwSelesai').value || '16:00',
        pelatih_id: pelatihId,
        pelatih_nama: plt ? plt.nama : '',
        lokasi: document.getElementById('jdwLokasi').value.trim(),
        target_peserta: document.getElementById('jdwTarget').value.trim() || 'Semua Peserta',
        status: document.getElementById('jdwStatus').value,
        materi: document.getElementById('jdwMateri').value.trim()
      };
      if (id) payload.id = id;
      const saved = await mutate(
        'presensi.jadwal.save',
        payload,
        (srv) => {
          const rec = srv || Object.assign({}, payload, { id: id || ('jdw-' + Date.now()), updated_at: todayIso() });
          const idx = state.jadwal.findIndex((j) => j.id === rec.id);
          if (idx >= 0) state.jadwal[idx] = rec;
          else state.jadwal.push(rec);
          return rec;
        },
        'Jadwal kegiatan tersimpan!'
      );
      if (saved && saved.id) ui.selectedJadwalId = saved.id;
      el.dlgJadwal.close();
      renderChrome();
      renderActiveView();
    } finally {
      btn.disabled = false;
    }
  });

  // =========================================================================
  // DIALOG 5: SERVER & AI THRESHOLD
  // =========================================================================
  function openServerDialog() {
    document.getElementById('inGasUrlCfg').value = API.getUrl() || ((window.PRESENSI_CONFIG && window.PRESENSI_CONFIG.GAS_API_URL) || '');
    document.getElementById('inFaceThreshold').value = String(ui.faceThreshold);
    document.getElementById('lblThresholdVal').textContent = ui.faceThreshold.toFixed(2);
    document.getElementById('serverPingStatus').classList.add('hidden');
    el.dlgServer.showModal();
  }

  document.getElementById('inFaceThreshold').addEventListener('input', (e) => {
    document.getElementById('lblThresholdVal').textContent = Number(e.target.value).toFixed(2);
  });

  document.getElementById('btnPingServer').addEventListener('click', async () => {
    const url = document.getElementById('inGasUrlCfg').value.trim();
    const box = document.getElementById('serverPingStatus');
    box.className = 'alert-box alert-info';
    box.textContent = 'Menguji koneksi ke server Google Apps Script SIMAS Terpadu...';
    try {
      const pong = await API.ping(url);
      if (pong && pong.ok) {
        box.className = 'alert-box alert-ok';
        box.textContent = `✔ Terhubung! ${pong.data.app || 'SIMAS Terpadu'} (versi ${pong.data.versi || '-'})`;
      } else {
        throw new Error('Respons server tidak valid.');
      }
    } catch (err) {
      box.className = 'alert-box alert-error';
      box.textContent = 'Gagal terhubung: ' + ((err && err.message) || 'Periksa URL /exec');
    }
  });

  el.formServerCfg.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('inGasUrlCfg').value.trim();
    const th = Number(document.getElementById('inFaceThreshold').value) || 0.50;
    ui.faceThreshold = th;
    localStorage.setItem(THRESHOLD_KEY, String(th));
    API.setCustomUrl(url);
    el.dlgServer.close();
    if (url && !API.getToken() && !IS_EMBED_SIMAS) {
      showLoginGate('');
    } else if (url && API.getToken()) {
      syncFromCloud(true);
    }
    showToast('Pengaturan server & ketelitian AI diperbarui.');
  });

  // =========================================================================
  // DIALOG 6: BUAT AKUN LOGIN PELATIH (ADMIN / KEPALA SEKOLAH)
  // =========================================================================
  function openAkunPelatihDialog(pelatihObj) {
    const p = pelatihObj || null;
    document.getElementById('akunPltLinkId').value = p ? p.id : '';
    const slug = p ? ('pelatih_' + String(p.nama || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 16)) : '';
    document.getElementById('akunPltUsername').value = p ? (p.username_akun || slug) : '';
    document.getElementById('akunPltNama').value = p ? (p.nama || '') : '';
    document.getElementById('akunPltBidang').value = p ? (p.bidang || '') : '';
    document.getElementById('akunPltPass').value = genRandomPass();
    document.getElementById('chkAutoMasterPelatih').checked = true;
    renderChipPicker('akunMultiChips', 'akunPltBidang');
    el.dlgAkunPelatih.showModal();
  }

  document.getElementById('btnGenPassPelatih').addEventListener('click', () => {
    document.getElementById('akunPltPass').value = genRandomPass();
  });

  el.formAkunPelatih.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSubmitAkunPelatih');
    btn.disabled = true;
    try {
      const username = document.getElementById('akunPltUsername').value.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
      const nama = document.getElementById('akunPltNama').value.trim();
      const bidang = document.getElementById('akunPltBidang').value.trim() || 'Multi Kegiatan';
      const password = document.getElementById('akunPltPass').value.trim();
      const linkId = document.getElementById('akunPltLinkId').value.trim();
      const autoMaster = document.getElementById('chkAutoMasterPelatih').checked;

      await API.call('users.create', { username, nama, role: 'pelatih', password });

      if (autoMaster) {
        const existing = linkId ? state.pelatih.find((x) => x.id === linkId) : null;
        const payload = existing
          ? Object.assign({}, existing, { username_akun: username, bidang: bidang || existing.bidang })
          : { nama, nip_nik: '-', bidang, username_akun: username, status_aktif: 'TRUE', catatan: 'Akun Multi-Kegiatan' };
        const saved = await API.call('presensi.pelatih.save', payload);
        const idx = state.pelatih.findIndex((x) => x.id === saved.id);
        if (idx >= 0) state.pelatih[idx] = saved;
        else state.pelatih.push(saved);
      }

      el.dlgAkunPelatih.close();
      await loadPelatihAccounts(true);
      renderChrome();
      renderMasterPelatih();
      copyLoginInfoWa(username, nama, password);
    } catch (err) {
      showToast('Gagal membuat akun pelatih: ' + ((err && err.message) || 'Coba username lain'));
    } finally {
      btn.disabled = false;
    }
  });

  // =========================================================================
  // DELEGATED GLOBAL CLICK / INPUT / CHANGE EVENTS
  // =========================================================================
  document.addEventListener('click', async (e) => {
    const closeBtn = e.target.closest('[data-close-dialog]');
    if (closeBtn) {
      const d = document.getElementById(closeBtn.getAttribute('data-close-dialog'));
      if (d && d.open) d.close();
      return;
    }

    const jumpTab = e.target.closest('[data-jump-tab]');
    if (jumpTab) return switchTab(jumpTab.getAttribute('data-jump-tab'));

    const openJdwTab = e.target.closest('[data-open-jadwal-tab]');
    if (openJdwTab) {
      ui.selectedJadwalId = openJdwTab.getAttribute('data-jid');
      return switchTab(openJdwTab.getAttribute('data-open-jadwal-tab'));
    }

    if (e.target.closest('#btnAddPelatih')) return openPelatihDialog(null);
    if (e.target.closest('#btnOpenBuatAkunPelatih') || e.target.closest('#btnQuickAkunPelatih')) return openAkunPelatihDialog(null);
    if (e.target.closest('#btnReloadAkunPelatih')) return loadPelatihAccounts(true);
    if (e.target.closest('#btnAddPeserta')) return openPesertaDialog(null);
    if (e.target.closest('#btnOpenBulkPeserta')) return el.dlgBulkPeserta.showModal();
    if (e.target.closest('#btnAddJadwal') || e.target.closest('#btnDashAddJadwal')) return openJadwalDialog(null);

    const chipBtn = e.target.closest('[data-chip-val]');
    if (chipBtn) {
      const val = chipBtn.getAttribute('data-chip-val');
      const inpId = chipBtn.getAttribute('data-chip-for');
      const boxId = chipBtn.getAttribute('data-chip-box');
      const inp = document.getElementById(inpId);
      if (inp) {
        const tags = splitTags(inp.value);
        const existsIdx = tags.findIndex((t) => t.toLowerCase() === val.toLowerCase());
        if (existsIdx >= 0) tags.splice(existsIdx, 1);
        else tags.push(val);
        inp.value = tags.join(', ');
        renderChipPicker(boxId, inpId);
      }
      return;
    }

    const buatAkunPlt = e.target.closest('[data-buat-akun-dari-plt]');
    if (buatAkunPlt) {
      const p = state.pelatih.find((x) => x.id === buatAkunPlt.getAttribute('data-buat-akun-dari-plt'));
      return openAkunPelatihDialog(p);
    }

    const copyAkun = e.target.closest('[data-copy-akun]');
    if (copyAkun) {
      copyLoginInfoWa(copyAkun.getAttribute('data-copy-akun'), copyAkun.getAttribute('data-copy-nama'), '');
      return;
    }

    const toggleAkun = e.target.closest('[data-toggle-akun-plt]');
    if (toggleAkun) {
      try {
        await API.call('users.toggle', { id: toggleAkun.getAttribute('data-toggle-akun-plt') });
        showToast('Status akun pelatih diperbarui.');
        await loadPelatihAccounts(true);
      } catch (err) {
        showToast('Gagal mengubah status akun: ' + ((err && err.message) || ''));
      }
      return;
    }

    const resetAkun = e.target.closest('[data-reset-akun-plt]');
    if (resetAkun) {
      const nama = resetAkun.getAttribute('data-reset-nama') || 'Pelatih';
      if (!confirm(`Reset kata sandi akun "${nama}" dan cabut sesi lamanya?`)) return;
      try {
        const res = await API.call('users.resetPassword', { id: resetAkun.getAttribute('data-reset-akun-plt') });
        copyLoginInfoWa(res.username, nama, res.sandiSementara);
        alert(`Kata sandi baru untuk @${res.username}:\n\n${res.sandiSementara}\n\n(Sudah disalin ke clipboard — siap kirim ke WhatsApp pelatih)`);
        await loadPelatihAccounts(true);
      } catch (err) {
        showToast('Gagal mereset sandi: ' + ((err && err.message) || ''));
      }
      return;
    }

    if (e.target.closest('#btnImportSdmPelatih')) {
      let added = 0;
      for (const s of state.sdm) {
        if (state.pelatih.some((p) => p.nama.toLowerCase() === String(s.nama || '').toLowerCase())) continue;
        await mutate(
          'presensi.pelatih.save',
          { nama: s.nama, nip_nik: s.nip || '-', bidang: s.jabatan || 'Pembina Sekolah', status_aktif: 'TRUE' },
          (srv) => {
            const rec = srv || { id: 'plt-' + Date.now() + '-' + added, nama: s.nama, nip_nik: s.nip || '-', bidang: s.jabatan || 'Pembina Sekolah', status_aktif: 'TRUE', paraf_data_url: '' };
            state.pelatih.push(rec);
            return rec;
          }
        );
        added++;
      }
      renderChrome();
      renderMasterPelatih();
      showToast(added ? `${added} SDM SIMAS ditambahkan ke Master Pelatih!` : 'Semua SDM SIMAS sudah ada di Master Pelatih.');
      return;
    }

    const editPlt = e.target.closest('[data-edit-pelatih]');
    if (editPlt) return openPelatihDialog(editPlt.getAttribute('data-edit-pelatih'));

    const delPlt = e.target.closest('[data-del-pelatih]');
    if (delPlt) {
      const id = delPlt.getAttribute('data-del-pelatih');
      if (!confirm('Hapus data pelatih ini?')) return;
      await mutate('presensi.pelatih.delete', { id }, () => {
        state.pelatih = state.pelatih.filter((p) => p.id !== id);
      }, 'Pelatih dihapus.');
      renderChrome();
      renderMasterPelatih();
      return;
    }

    const editPsr = e.target.closest('[data-edit-peserta]');
    if (editPsr) return openPesertaDialog(editPsr.getAttribute('data-edit-peserta'));

    const delPsr = e.target.closest('[data-del-peserta]');
    if (delPsr) {
      const id = delPsr.getAttribute('data-del-peserta');
      if (!confirm('Hapus data peserta ini?')) return;
      await mutate('presensi.peserta.delete', { id }, () => {
        state.peserta = state.peserta.filter((p) => p.id !== id);
      }, 'Peserta dihapus.');
      renderChrome();
      renderMasterPeserta();
      return;
    }

    const editJdw = e.target.closest('[data-edit-jadwal]');
    if (editJdw) return openJadwalDialog(editJdw.getAttribute('data-edit-jadwal'));

    const delJdw = e.target.closest('[data-del-jadwal]');
    if (delJdw) {
      const id = delJdw.getAttribute('data-del-jadwal');
      if (!confirm('Hapus jadwal kegiatan ini?')) return;
      await mutate('presensi.jadwal.delete', { id }, () => {
        state.jadwal = state.jadwal.filter((j) => j.id !== id);
      }, 'Jadwal dihapus.');
      ensureDefaultSelectedJadwal();
      renderChrome();
      renderJadwal();
      return;
    }

    // 4. TEMPEL PARAF PELATIH 1-KLIK
    const stampPlt = e.target.closest('[data-stamp-pelatih]');
    if (stampPlt) {
      const jadwal = getSelectedJadwal();
      if (!jadwal) return showToast('Pilih jadwal kegiatan terlebih dahulu.');
      const pid = stampPlt.getAttribute('data-stamp-pelatih');
      const plt = state.pelatih.find((p) => p.id === pid);
      if (!plt) return;
      if (!plt.paraf_data_url) {
        showToast('Pelatih belum memiliki paraf digital. Silakan gambar parafnya dulu.');
        return openPelatihDialog(plt.id);
      }
      const matInput = document.getElementById('mat_' + pid);
      const materi = matInput ? matInput.value.trim() : (jadwal.materi || '');
      const payload = {
        jadwal_id: jadwal.id,
        pelatih_id: plt.id,
        pelatih_nama: plt.nama,
        tanggal: jadwal.tanggal || todayIso(),
        waktu_paraf: nowTimeWib(),
        status_hadir: 'Hadir',
        paraf_data_url: plt.paraf_data_url,
        materi_ringkas: materi,
        perangkat: /Android/i.test(navigator.userAgent) ? 'Android' : 'Windows/Web'
      };
      await mutate(
        'presensi.hadirPelatih.stamp',
        payload,
        (srv) => {
          const rec = srv || Object.assign({ id: 'hpl-' + Date.now() }, payload);
          const idx = state.hadirPelatih.findIndex((h) => h.jadwal_id === jadwal.id && h.pelatih_id === plt.id);
          if (idx >= 0) state.hadirPelatih[idx] = rec;
          else state.hadirPelatih.push(rec);
          return rec;
        },
        `✔ Paraf ${plt.nama} berhasil ditempel!`
      );
      FACE.playSuccessChime();
      renderHadirPelatih();
      return;
    }

    const pltStBtn = e.target.closest('[data-pelatih-status]');
    if (pltStBtn) {
      const jadwal = getSelectedJadwal();
      if (!jadwal) return;
      const pid = pltStBtn.getAttribute('data-pelatih-status');
      const stVal = pltStBtn.getAttribute('data-st');
      const plt = state.pelatih.find((p) => p.id === pid);
      if (!plt) return;
      const catatan = prompt(`Catatan ${stVal} untuk ${plt.nama} (opsional):`, '') || '';
      const payload = {
        jadwal_id: jadwal.id,
        pelatih_id: plt.id,
        pelatih_nama: plt.nama,
        tanggal: jadwal.tanggal || todayIso(),
        waktu_paraf: nowTimeWib(),
        status_hadir: stVal,
        paraf_data_url: '',
        catatan
      };
      await mutate('presensi.hadirPelatih.stamp', payload, (srv) => {
        const rec = srv || Object.assign({ id: 'hpl-' + Date.now() }, payload);
        const idx = state.hadirPelatih.findIndex((h) => h.jadwal_id === jadwal.id && h.pelatih_id === plt.id);
        if (idx >= 0) state.hadirPelatih[idx] = rec;
        else state.hadirPelatih.push(rec);
        return rec;
      }, `${plt.nama} dicatat ${stVal}.`);
      renderHadirPelatih();
      return;
    }

    const delHpl = e.target.closest('[data-del-hadir-pelatih]');
    if (delHpl) {
      const id = delHpl.getAttribute('data-del-hadir-pelatih');
      await mutate('presensi.hadirPelatih.delete', { id }, () => {
        state.hadirPelatih = state.hadirPelatih.filter((h) => h.id !== id);
      }, 'Kehadiran pelatih dibatalkan.');
      renderHadirPelatih();
      return;
    }

    // 5. SCAN WAJAH PESERTA & PRESENSI CEPAT
    if (e.target.closest('#btnToggleScanner')) {
      if (ui.scanRunning) {
        stopLiveScanner();
        renderHadirPeserta();
      } else {
        startLiveScanner();
      }
      return;
    }

    if (e.target.closest('#btnFlipScanCam')) {
      ui.scanFacing = ui.scanFacing === 'user' ? 'environment' : 'user';
      if (ui.scanRunning) {
        stopLiveScanner();
        startLiveScanner();
      }
      return;
    }

    if (e.target.closest('#btnManualSnapMark')) {
      const jadwal = getSelectedJadwal();
      const sel = document.getElementById('selManualCamPeserta');
      const pid = sel ? sel.value : '';
      if (!jadwal || !pid) return showToast('Pilih nama peserta di dropdown terlebih dahulu.');
      const psr = state.peserta.find((p) => p.id === pid);
      if (!psr) return;
      const videoEl = document.getElementById('scanVideo');
      let proofUrl = '';
      if (ui.scanRunning && videoEl && videoEl.readyState >= 2) {
        proofUrl = FACE.captureVideoSnapshot(videoEl, {
          maxDim: 260,
          maxChars: 24000,
          mirror: ui.scanFacing === 'user',
          stampLines: [`✔ ${psr.nama} (Kamera Pelatih)`, `${RPT.formatTglIndo(jadwal.tanggal)} ${nowTimeWib()} WIB`]
        });
      }
      if (ui.scanSound) FACE.playSuccessChime();
      FACE.vibrateSuccess();
      showScanBanner(psr.nama, proofUrl ? '✔ HADIR • Verifikasi Foto Kamera Pelatih' : '✔ HADIR • Verifikasi Pelatih');
      await markPesertaAttendance(jadwal, psr, {
        status_hadir: 'Hadir',
        metode: proofUrl ? 'verifikasi_kamera' : 'manual',
        foto_bukti_url: proofUrl
      });
      return;
    }

    const quickPsr = e.target.closest('[data-quick-peserta]');
    if (quickPsr) {
      const jadwal = getSelectedJadwal();
      if (!jadwal) return;
      const pid = quickPsr.getAttribute('data-quick-peserta');
      const st = quickPsr.getAttribute('data-st');
      const psr = state.peserta.find((p) => p.id === pid);
      if (!psr) return;
      await markPesertaAttendance(jadwal, psr, { status_hadir: st, metode: 'manual' });
      return;
    }

    if (e.target.closest('#btnMarkAllHadir')) {
      const jadwal = getSelectedJadwal();
      if (!jadwal) return;
      const list = getPesertaForJadwal(jadwal);
      if (!list.length) return showToast('Tidak ada peserta pada jadwal ini.');
      if (!confirm(`Tandai HADIR ✔ untuk seluruh ${list.length} peserta pada sesi "${jadwal.nama_kegiatan}"?`)) return;
      const wib = nowTimeWib();
      const items = list.map((p) => ({
        peserta_id: p.id,
        kode_peserta: p.kode_peserta || '',
        peserta_nama: p.nama,
        kelas_unit: p.kelas_unit || '',
        tanggal: jadwal.tanggal || todayIso(),
        waktu_hadir: wib,
        status_hadir: 'Hadir',
        metode: 'manual',
        pelatih_verifikasi: state.me.nama || 'Pelatih'
      }));
      await mutate(
        'presensi.hadirPeserta.batch',
        { jadwal_id: jadwal.id, tanggal: jadwal.tanggal, items },
        (srv) => {
          const savedList = (srv && srv.items) || items.map((it, i) => Object.assign({ id: 'hps-' + Date.now() + '-' + i, jadwal_id: jadwal.id }, it));
          savedList.forEach((rec) => {
            const idx = state.hadirPeserta.findIndex((h) => h.jadwal_id === jadwal.id && h.peserta_id === rec.peserta_id);
            if (idx >= 0) state.hadirPeserta[idx] = rec;
            else state.hadirPeserta.push(rec);
          });
        },
        `${list.length} peserta ditandai ✔ Hadir!`
      );
      renderHadirPeserta();
      return;
    }

    // 6. DOKUMENTASI HAPUS
    const delDok = e.target.closest('[data-del-dok]');
    if (delDok) {
      const id = delDok.getAttribute('data-del-dok');
      if (!confirm('Hapus foto dokumentasi ini?')) return;
      await mutate('presensi.dokumentasi.delete', { id }, () => {
        state.dokumentasi = state.dokumentasi.filter((d) => d.id !== id);
      }, 'Foto dokumentasi dihapus.');
      renderChrome();
      renderDokumentasi();
      return;
    }

    // 7. LAPORAN PRINT & CSV
    if (e.target.closest('#btnPrintReport')) {
      const j = getSelectedJadwal();
      const job = ui.rptMode === 'session' && j
        ? `Laporan_${j.nama_kegiatan}_${j.tanggal}`
        : `Rekap_Presensi_${ui.rptBulan}`;
      RPT.triggerPrint(job, ui.rptPaper, ui.rptOrientation);
      return;
    }
    if (e.target.closest('#btnExportReportCsv')) {
      exportReportCsv();
    }
  });

  function renderKeepingFocus(inputId, renderFn) {
    const active = document.getElementById(inputId);
    const pos = active && typeof active.selectionStart === 'number' ? active.selectionStart : null;
    renderFn();
    const next = document.getElementById(inputId);
    if (next) {
      next.focus();
      if (pos !== null) {
        try { next.setSelectionRange(pos, pos); } catch { /* noop */ }
      }
    }
  }

  document.addEventListener('input', (e) => {
    if (e.target.id === 'inSearchPelatih') { ui.searchPelatih = e.target.value; renderKeepingFocus('inSearchPelatih', renderMasterPelatih); }
    else if (e.target.id === 'inSearchPeserta') { ui.searchPeserta = e.target.value; renderKeepingFocus('inSearchPeserta', renderMasterPeserta); }
    else if (e.target.id === 'inSearchJadwal') { ui.searchJadwal = e.target.value; renderKeepingFocus('inSearchJadwal', renderJadwal); }
    else if (e.target.id === 'inSearchHadirPeserta') { ui.searchHadirPeserta = e.target.value; renderKeepingFocus('inSearchHadirPeserta', renderHadirPeserta); }
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-change-jadwal]')) {
      ui.selectedJadwalId = e.target.value;
      if (ui.tab === 'hadir-peserta' && ui.scanRunning) {
        stopLiveScanner();
      }
      renderActiveView();
    } else if (e.target.id === 'selFilterKegPeserta') {
      ui.filterKegiatanPeserta = e.target.value;
      renderMasterPeserta();
    } else if (e.target.id === 'selFilterJenisJadwal') {
      ui.filterJenisJadwal = e.target.value;
      renderJadwal();
    } else if (e.target.id === 'chkScanContinuous') {
      ui.scanContinuous = e.target.checked;
    } else if (e.target.id === 'chkScanSound') {
      ui.scanSound = e.target.checked;
    } else if (e.target.id === 'chkDokStamp') {
      ui.dokStampOn = e.target.checked;
    } else if (e.target.id === 'inputDokCamera' || e.target.id === 'inputDokGallery') {
      handleDokFiles(e.target.files);
      e.target.value = '';
    } else if (e.target.id === 'selFilterDokJadwal') {
      ui.filterDokJadwal = e.target.value;
      renderDokumentasi();
    } else if (e.target.id === 'selRptMode') {
      ui.rptMode = e.target.value;
      renderLaporan();
    } else if (e.target.id === 'inRptBulan') {
      ui.rptBulan = e.target.value;
      renderLaporan();
    } else if (e.target.id === 'selRptPaper') {
      ui.rptPaper = e.target.value;
      renderLaporan();
    } else if (e.target.id === 'selRptOrient') {
      ui.rptOrientation = e.target.value;
      renderLaporan();
    } else if (e.target.matches('[data-rpt-chk]')) {
      const k = e.target.getAttribute('data-rpt-chk');
      ui[k] = e.target.checked;
      renderLaporan();
    }
  });

  // =========================================================================
  // JEMBATAN SIMAS TERPADU (SSO TOKEN + IDENTITAS SEKOLAH + CETAK + TAB SYNC)
  // =========================================================================
  let simasSyncedOnce = false;
  window.addEventListener('message', (event) => {
    const data = event && event.data;
    if (!data || data.source !== 'SIMAS_SHELL') return;

    if (data.type === 'SYNC_STATE' && data.state) {
      const s = data.state;
      if (s.school) state.school = Object.assign({}, state.school, s.school);
      if (s.officials) state.officials = Object.assign({}, state.officials, s.officials);
      if (Array.isArray(s.employees)) state.sdm = s.employees;
      if (s.activeUser) state.me = s.activeUser;
      else if (s.activeRole) state.me = { username: s.activeRole.id, nama: s.activeRole.userName, role: s.activeRole.id, roleName: s.activeRole.name };

      API.setParentBridge(s.authToken || '', s.gasApiUrl || '', s.isCloudMode);
      if (s.isCloudMode && s.authToken) {
        if (!simasSyncedOnce) {
          simasSyncedOnce = true;
          syncFromCloud(false);
        } else {
          renderChrome();
          if (ui.tab === 'laporan') renderLaporan();
        }
      } else {
        state.mode = 'local';
        setSyncVisual('local', 'Mode Lokal');
        loadLocalSnapshot();
        ensureDefaultSelectedJadwal();
        renderChrome();
        renderActiveView();
      }
    } else if (data.type === 'SWITCH_PRESENSI_TAB' && data.tab) {
      switchTab(data.tab, true);
    } else if (data.type === 'PRINT_SCREEN') {
      if (ui.tab !== 'laporan') {
        switchTab('laporan');
        setTimeout(() => RPT.triggerPrint('Laporan_Presensi_Kegiatan', ui.rptPaper, ui.rptOrientation), 120);
      } else {
        RPT.triggerPrint('Laporan_Presensi_Kegiatan', ui.rptPaper, ui.rptOrientation);
      }
    }
  });

  // Handler tombol Back HP Android (Android WebView MainActivity)
  window.handleAndroidBackPress = function () {
    const openDlg = document.querySelector('dialog[open]');
    if (openDlg) { openDlg.close(); return true; }
    if (el.sidebar.classList.contains('drawer-open')) { closeDrawer(); return true; }
    if (ui.scanRunning) { stopLiveScanner(); renderHadirPeserta(); return true; }
    if (ui.tab !== 'dashboard') { switchTab('dashboard'); return true; }
    return false;
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ui.scanRunning) stopLiveScanner();
  });

  // =========================================================================
  // BOOTSTRAP AWAL
  // =========================================================================
  async function bootstrap() {
    if (IS_EMBED_SIMAS) {
      loadLocalSnapshot();
      ensureDefaultSelectedJadwal();
      renderChrome();
      renderActiveView();
      window.parent.postMessage({ source: 'SIMAS_MODULE_BRIDGE', type: 'SCREEN_READY' }, '*');
      return;
    }

    if (!API.isOnlineConfigured()) {
      state.mode = 'local';
      loadLocalSnapshot();
      ensureDefaultSelectedJadwal();
      setSyncVisual('local', 'Mode Lokal');
      renderChrome();
      renderActiveView();
      return;
    }

    const tok = API.getToken();
    if (!tok) {
      renderChrome();
      showLoginGate('');
      return;
    }

    // F5 tanpa menunggu: pulihkan boot tersimpan di sessionStorage lalu revalidasi di latar
    const cached = API.getCachedBoot();
    if (cached) {
      state.mode = 'online';
      hydrateBootData(cached);
      hideLoginGate();
      setSyncVisual('online', 'Online');
      renderChrome();
      renderActiveView();
      syncFromCloud(false);
    } else {
      hideLoginGate();
      renderChrome();
      const ok = await syncFromCloud(false);
      if (!ok && !API.getToken()) showLoginGate('');
    }
  }

  bootstrap();
})();
