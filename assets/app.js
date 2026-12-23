/**
 * SIMAS Terpadu — Unified Application Shell Controller (v3 — Cloud Secure Edition)
 * Mendukung Mode Cloud Aman (Google Apps Script + Google Sheets + Login HMAC + RBAC + Audit Log)
 * maupun Mode Lokal/Demo (tanpa mengurangi satu pun dari 7 Menu Utama & 44 Layar asli).
 */
(function () {
  const REG = window.SIMAS_REGISTRY;
  const API = window.SIMAS_API;
  const STORE = window.SIMAS_STORE;

  const ui = {
    view: 'home', // 'home' | 'module' | 'settings'
    moduleId: null,
    screenId: null,
    settingsTab: 'school', // 'school' | 'officials' | 'budget' | 'numbering' | 'pipeline' | 'appearance' | 'security'
    cloudUsers: [],
    cloudSecrets: [],
    cloudAudit: [],
    securityLoading: false,
    securityLoadedOnce: false
  };

  const el = {
    loginGate: document.getElementById('loginGate'),
    loginForm: document.getElementById('loginForm'),
    loginUsername: document.getElementById('loginUsername'),
    loginPassword: document.getElementById('loginPassword'),
    loginError: document.getElementById('loginError'),
    btnLoginSubmit: document.getElementById('btnLoginSubmit'),
    loginServerInfo: document.getElementById('loginServerInfo'),
    btnSwitchOfflineDemo: document.getElementById('btnSwitchOfflineDemo'),
    brandBadge: document.getElementById('brandBadge'),
    brandSchoolSub: document.getElementById('brandSchoolSub'),
    btnBrand: document.getElementById('btnBrandHome'),
    menuStrip: document.getElementById('mainMenuStrip'),
    topbarTaBadge: document.getElementById('topbarTaBadge'),
    btnCloudStatus: document.getElementById('btnCloudStatus'),
    cloudDot: document.getElementById('cloudDot'),
    cloudLabel: document.getElementById('cloudLabel'),
    topbarRoleSelect: document.getElementById('topbarRoleSelect'),
    topbarUserPill: document.getElementById('topbarUserPill'),
    topbarUserText: document.getElementById('topbarUserText'),
    btnGlobalSettings: document.getElementById('btnGlobalSettings'),
    btnLogout: document.getElementById('btnLogout'),
    btnSearch: document.getElementById('btnOpenSearch'),
    subbar: document.getElementById('subbar'),
    subbarModPill: document.getElementById('subbarModulePill'),
    subbarScreens: document.getElementById('subbarScreens'),
    subbarPipelineSlot: document.getElementById('subbarPipelineSlot'),
    btnPrintScreen: document.getElementById('btnPrintScreen'),
    btnOpenRaw: document.getElementById('btnOpenRaw'),
    homeView: document.getElementById('homeView'),
    settingsView: document.getElementById('settingsView'),
    iframeStage: document.getElementById('iframeStage'),
    moduleFrame: document.getElementById('moduleFrame'),
    iframeLoader: document.getElementById('iframeLoader'),
    searchBackdrop: document.getElementById('searchBackdrop'),
    searchInput: document.getElementById('searchInput'),
    searchResults: document.getElementById('searchResults'),
    pipelineModalBackdrop: document.getElementById('pipelineModalBackdrop'),
    pipelineModalTitle: document.getElementById('pipelineModalTitle'),
    pipelineTransferForm: document.getElementById('pipelineTransferForm'),
    pfFlow: document.getElementById('pfFlow'),
    pfPresetSelect: document.getElementById('pfPresetSelect'),
    pfTitle: document.getElementById('pfTitle'),
    pfCode: document.getElementById('pfCode'),
    pfQty: document.getElementById('pfQty'),
    pfAmount: document.getElementById('pfAmount'),
    btnClosePipelineModal: document.getElementById('btnClosePipelineModal'),
    btnCancelPipelineModal: document.getElementById('btnCancelPipelineModal'),
    cloudModalBackdrop: document.getElementById('cloudModalBackdrop'),
    cloudConnectForm: document.getElementById('cloudConnectForm'),
    inputGasUrl: document.getElementById('inputGasUrl'),
    cloudTestStatus: document.getElementById('cloudTestStatus'),
    btnCloseCloudModal: document.getElementById('btnCloseCloudModal'),
    btnDisconnectCloud: document.getElementById('btnDisconnectCloud'),
    btnTestConnectCloud: document.getElementById('btnTestConnectCloud'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 3200);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getModule(id) {
    return REG.modules.find((m) => m.id === id) || null;
  }

  function getScreen(mod, screenId) {
    if (!mod) return null;
    return mod.screens.find((s) => s.id === screenId) || mod.screens[0];
  }

  function pushStateToIframe() {
    if (ui.view !== 'module' || !el.moduleFrame.contentWindow) return;
    const base = STORE.getState();
    const enriched = Object.assign({}, base, {
      cloudUsers: ui.cloudUsers || [],
      activeUser: STORE.getServerUser ? STORE.getServerUser() : null,
      activeRole: STORE.getActiveRole ? STORE.getActiveRole() : null,
      authToken: API.getToken ? API.getToken() : '',
      gasApiUrl: API.getUrl ? API.getUrl() : '',
      isCloudMode: API.isCloudMode ? API.isCloudMode() : false
    });
    el.moduleFrame.contentWindow.postMessage(
      { source: 'SIMAS_SHELL', type: 'SYNC_STATE', state: enriched },
      '*'
    );
  }

  // =========================================================================
  // LOGIN GATE & SESSION BOOTSTRAP (gas-scale-turbo2 §4.3)
  // =========================================================================
  function showLoginGate(message) {
    el.loginGate.classList.remove('hidden');
    if (message) {
      el.loginError.textContent = message;
      el.loginError.classList.remove('hidden');
    } else {
      el.loginError.classList.add('hidden');
    }
    const url = API.getUrl();
    el.loginServerInfo.textContent = url ? 'Server: ' + url.slice(0, 38) + '…' : 'Server GAS';
    // Sembunyikan tombol "Mode Lokal" jika URL permanen di assets/config.js sudah diisi
    const hardcoded = !!(window.SIMAS_CONFIG && window.SIMAS_CONFIG.GAS_API_URL && window.SIMAS_CONFIG.GAS_API_URL.trim());
    el.btnSwitchOfflineDemo.classList.toggle('hidden', hardcoded);
    API.hangatkan('login');
    setTimeout(() => el.loginUsername.focus(), 50);
  }

  function hideLoginGate() {
    el.loginGate.classList.add('hidden');
  }

  API.onAuthExpired = function (msg) {
    STORE.clearServerUser();
    showLoginGate(msg || 'Sesi Anda telah berakhir. Silakan masuk kembali.');
  };

  async function bootstrapApp() {
    if (!API.isCloudMode()) {
      hideLoginGate();
      routeFromHash();
      return;
    }

    const token = API.getToken();
    const cachedBoot = API.getCachedBoot();
    if (!token) {
      showLoginGate('');
      return;
    }

    // F5 tanpa menunggu: pulihkan boot dari sessionStorage lalu revalidasi diam di latar
    if (cachedBoot) {
      STORE.hydrateFromServer(cachedBoot);
      hideLoginGate();
      routeFromHash();
      try {
        const fresh = await API.call('app.boot', {});
        API.saveSession(API.getToken(), fresh.me, fresh);
        STORE.hydrateFromServer(fresh);
      } catch (err) {
        if (err && err.code === 'AUTH_REQUIRED') return;
      }
      return;
    }

    try {
      const bootData = await API.call('app.boot', {});
      API.saveSession(token, bootData.me, bootData);
      STORE.hydrateFromServer(bootData);
      hideLoginGate();
      routeFromHash();
    } catch (err) {
      API.clearSession();
      showLoginGate((err && err.message) || 'Silakan masuk untuk melanjutkan.');
    }
  }

  // =========================================================================
  // RENDER TOPBAR & SUBBAR
  // =========================================================================
  function renderTopbar() {
    const st = STORE.getState();
    const role = STORE.getActiveRole();
    const isCloud = API.isCloudMode();

    el.brandSchoolSub.textContent = st.school.namaSekolah || 'Atur Identitas Sekolah';
    el.topbarTaBadge.textContent = `TA ${st.budget.tahunAnggaran || '2026'}`;

    if (st.school.logoDataUrl) {
      el.brandBadge.innerHTML = `<img src="${st.school.logoDataUrl}" alt="Logo" />`;
    } else {
      el.brandBadge.textContent = (st.school.singkatan || 'SM').slice(0, 2).toUpperCase();
    }

    // Status Cloud Pill
    el.cloudDot.classList.toggle('online', isCloud);
    el.cloudLabel.textContent = isCloud ? 'Google Sheets' : 'Mode Lokal';

    // Mode Cloud: Role dikunci token HMAC server; Mode Lokal: dropdown simulasi
    if (isCloud) {
      el.topbarRoleSelect.classList.add('hidden');
      el.topbarUserPill.classList.remove('hidden');
      el.btnLogout.classList.remove('hidden');
      el.topbarUserText.textContent = `${role.userName} (${role.badge})`;
    } else {
      el.topbarRoleSelect.classList.remove('hidden');
      el.topbarUserPill.classList.add('hidden');
      el.btnLogout.classList.add('hidden');
      el.topbarRoleSelect.innerHTML = STORE.ROLES.map(
        (r) => `<option value="${r.id}" ${r.id === role.id ? 'selected' : ''}>${r.name}</option>`
      ).join('');
    }

    const items = [
      `<button class="menu-item ${ui.view === 'home' ? 'active' : ''}" data-nav-home="1" title="Beranda Utama Terpadu">
        <span class="material-symbols-outlined">grid_view</span>
        <span>Beranda</span>
      </button>`
    ];

    REG.modules.forEach((mod) => {
      const allowed = STORE.canAccessModule(mod.id);
      const isActive = ui.view === 'module' && ui.moduleId === mod.id;
      items.push(
        `<button class="menu-item ${isActive ? 'active' : ''} ${allowed ? '' : 'locked'}" data-module-id="${mod.id}" title="${
          allowed ? mod.title : `Terkunci untuk role ${role.name}`
        }">
          <span class="material-symbols-outlined">${allowed ? mod.icon : 'lock'}</span>
          <span>${mod.shortTitle}</span>
        </button>`
      );
    });

    el.menuStrip.innerHTML = items.join('');
    el.btnGlobalSettings.classList.toggle('active', ui.view === 'settings');
  }

  function renderSubbar() {
    if (ui.view !== 'module') {
      el.subbar.classList.add('hidden');
      return;
    }
    const mod = getModule(ui.moduleId);
    if (!mod) return;
    const scr = getScreen(mod, ui.screenId);

    el.subbar.classList.remove('hidden');
    el.subbarModPill.style.background = mod.accentBg;
    el.subbarModPill.style.color = mod.accent;
    el.subbarModPill.innerHTML = `<span class="material-symbols-outlined" style="font-size:15px">${mod.icon}</span> ${mod.shortTitle}`;

    el.subbarScreens.innerHTML = mod.screens
      .map(
        (s) => `
      <button class="screen-pill ${s.id === scr.id ? 'active' : ''}" data-screen-id="${s.id}">
        <span class="material-symbols-outlined">${s.icon}</span>
        <span>${s.label}</span>
      </button>`
      )
      .join('');

    const pipeBtns = [];
    const sourceFlow = STORE.getSourceFlowFor(mod.id, scr.id);
    if (sourceFlow) {
      pipeBtns.push(
        `<button class="subbar-tool-btn pipe-action-send" data-open-pipe-send="${sourceFlow.id}" title="${sourceFlow.label}">
          <span class="material-symbols-outlined">send</span>
          <span>${sourceFlow.actionLabel}</span>
        </button>`
      );
    }

    const pendingIncoming = STORE.getPendingTransfersFor(mod.id, scr.id);
    if (pendingIncoming.length > 0) {
      pipeBtns.push(
        `<button class="subbar-tool-btn pipe-action-import" data-import-incoming="1" title="Impor data masuk dari modul terintegrasi">
          <span class="material-symbols-outlined">download_done</span>
          <span>Impor Masuk (${pendingIncoming.length})</span>
        </button>`
      );
    }
    el.subbarPipelineSlot.innerHTML = pipeBtns.join('');
    el.btnOpenRaw.href = scr.path;
  }

  // =========================================================================
  // RENDER BERANDA UTAMA TERPADU
  // =========================================================================
  function renderHome() {
    const st = STORE.getState();
    const role = STORE.getActiveRole();
    const isCloud = API.isCloudMode();
    const totalScreens = REG.modules.reduce((acc, m) => acc + m.screens.length, 0);
    const totalPagu = STORE.getTotalPagu(st.budget);
    const pendingCount = st.pipeline.transfers.filter((t) => t.status === 'siap_impor').length;

    const pipeline = [
      { step: 'Tahap 1', modId: 'generator-pbd', name: 'Generator PBD', desc: 'Rapor → RKJM → RKT → Pra-ARKAS' },
      { step: 'Tahap 2', modId: 'e-rkas', name: 'e-RKAS Sekolah', desc: 'Kertas Kerja, BKU & Pengesahan' },
      { step: 'Tahap 3', modId: 'daftar-belanja', name: 'Daftar Belanja', desc: 'Transaksi SIPLah/BOSP & F4' },
      { step: 'Tahap 4', modId: 'amprah-kwitansi', name: 'Amprah & Kwitansi', desc: 'Honor, PPh 21 & Kwitansi BPU' },
      { step: 'Tahap 5', modId: 'sibas-aset', name: 'SIBAS Aset', desc: 'Buku Induk & Cetak KIR' }
    ];

    const isolationNotice =
      role.id === 'anggota-gugus'
        ? `<div class="isolation-alert">
            <div>
              <strong>Mode Isolasi Gugus Aktif (${escapeHtml(role.name)}):</strong>
              Demi keamanan data internal ${escapeHtml(st.school.namaSekolah)}, modul keuangan/aset/surat terkunci di level server &amp; antarmuka. Anda memiliki akses ke portal <strong>KKG &amp; KKKS</strong>.
            </div>
            <button class="btn-primary" data-jump-mod="kkg-kkks">Buka KKG &amp; KKKS</button>
          </div>`
        : role.id === 'pelatih'
          ? `<div class="isolation-alert" style="background:#f0fdfa;border-color:#5eead4;color:#115e59">
              <div>
                <strong>Mode Pelatih Kegiatan Aktif (${escapeHtml(role.name)}):</strong>
                Akun Anda difokuskan ke <strong>Presensi Kegiatan Online</strong> (Jadwal, Paraf Pelatih, Scan Wajah Peserta, Dokumentasi &amp; Laporan Cetak). Modul keuangan/internal sekolah terisolasi otomatis.
              </div>
              <button class="btn-primary" style="background:#0d9488;border-color:#0d9488" data-jump-mod="presensi-kegiatan">Buka Presensi Kegiatan</button>
            </div>`
          : '';

    const cloudBanner = isCloud
      ? `<div class="sync-banner">
          <div>
            <h3>🔒 Penyimpanan Aman Google Sheets Aktif (${escapeHtml(role.userName)} • ${escapeHtml(role.name)})</h3>
            <p>
              Dilindungi Script Properties + Token Sesi HMAC + Log Audit.
              ${API.lastMs ? `Latensi terakhir: <strong>${API.lastMs} ms</strong> • ` : ''}
              Mode Tema: <strong>${st.appearance.themeMode === 'unified' ? 'Seragam Biru SIMAS' : 'Identitas Tiap Modul'}</strong>
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-secondary" id="btnHomeRefreshCloud">
              <span class="material-symbols-outlined" style="font-size:16px">refresh</span>
              Segarkan Server
            </button>
            <button class="btn-primary" id="btnHomeOpenSecurity">
              <span class="material-symbols-outlined" style="font-size:16px">verified_user</span>
              Akun &amp; Audit
            </button>
          </div>
        </div>`
      : `<div class="sync-banner" style="background:linear-gradient(90deg,#fffbeb,#eff6ff);border-color:#fcd34d">
          <div>
            <h3>Mode Lokal / Pratinjau — Siap Dihubungkan ke Google Sheets &amp; GitHub Pages</h3>
            <p>
              Backend aman sudah disiapkan di folder <code>backend-gas/</code> (5 berkas siap salin). Ikuti <code>PANDUAN_DEPLOY_AMAN.md</code> lalu hubungkan URL <code>/exec</code> di <code>assets/config.js</code> atau klik tombol di samping.
            </p>
          </div>
          <button class="btn-primary" id="btnHomeConnectCloud">
            <span class="material-symbols-outlined" style="font-size:16px">cloud_upload</span>
            Hubungkan Google Sheets
          </button>
        </div>`;

    el.homeView.innerHTML = `
      <div class="portal-container">
        ${isolationNotice}

        <section class="hero-card">
          <div>
            <div class="hero-tag">
              <span class="material-symbols-outlined" style="font-size:15px">${isCloud ? 'cloud_done' : 'verified'}</span>
              ${isCloud ? 'Terhubung Google Sheets (Aman)' : 'Mode Lokal'} • TA ${escapeHtml(st.budget.tahunAnggaran)} • ${escapeHtml(role.name)}
            </div>
            <h1>${escapeHtml(st.school.namaSekolah)}</h1>
            <p>
              NPSN ${escapeHtml(st.school.npsn)} • ${escapeHtml(st.school.dinas)}.
              Seluruh 7 menu utama dan 44 layar bawaan tersinkronisasi dengan Pengaturan Terpusat, Master SDM, dan Alur Data Antar-Modul.
            </p>
          </div>
          <div class="hero-stats">
            <div class="stat-box">
              <div class="stat-num">${role.allowedModules.length}/${REG.modules.length}</div>
              <div class="stat-lbl">Menu Dapat Diakses</div>
            </div>
            <div class="stat-box">
              <div class="stat-num">${totalScreens}</div>
              <div class="stat-lbl">Layar Utuh</div>
            </div>
            ${
              role.id !== 'anggota-gugus'
                ? `<div class="stat-box">
                    <div class="stat-num">${STORE.formatRupiah(totalPagu).replace('Rp ', '')}</div>
                    <div class="stat-lbl">Total Pagu BOSP</div>
                  </div>
                  <div class="stat-box">
                    <div class="stat-num">${pendingCount}</div>
                    <div class="stat-lbl">Antrean Lintas Modul</div>
                  </div>`
                : ''
            }
          </div>
        </section>

        ${cloudBanner}

        <section class="section-card">
          <div class="section-head">
            <div>
              <h2>
                <span class="material-symbols-outlined" style="color:#1d4ed8">hub</span>
                Alur Kerja Terintegrasi (Perencanaan → Keuangan → Aset)
              </h2>
              <p>Jembatan data antar-modul ${st.pipeline.enabled ? 'AKTIF' : 'NONAKTIF'} — kirim Pra-ARKAS ke e-RKAS, Belanja Modal ke SIBAS, dan Amprah ke BKU.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-secondary" id="btnHomeOpenPipeline">
                <span class="material-symbols-outlined" style="font-size:16px">sync_alt</span>
                Antrean Data (${pendingCount})
              </button>
              <button class="btn-primary" id="btnHomeOpenSettings">
                <span class="material-symbols-outlined" style="font-size:16px">tune</span>
                Pengaturan Terpusat
              </button>
            </div>
          </div>
          <div class="pipeline-row">
            ${pipeline
              .map((p, idx) => {
                const allowed = STORE.canAccessModule(p.modId);
                return `
                  <button class="pipe-node ${allowed ? '' : 'locked'}" data-jump-mod="${p.modId}">
                    <div class="pipe-step">${p.step} ${allowed ? '' : '🔒'}</div>
                    <div class="pipe-name">${p.name}</div>
                    <div class="pipe-desc">${p.desc}</div>
                  </button>
                  ${idx < pipeline.length - 1 ? '<span class="material-symbols-outlined pipe-arrow">arrow_forward</span>' : ''}
                `;
              })
              .join('')}
          </div>
        </section>

        <section>
          <div class="section-head">
            <div>
              <h2>
                <span class="material-symbols-outlined" style="color:#1d4ed8">apps</span>
                7 Menu Utama Aplikasi
              </h2>
              <p>Semua layar bawaan tetap utuh. Klik kartu untuk membuka modul atau langsung lompat ke sub-layar tertentu.</p>
            </div>
          </div>

          <div class="modules-grid">
            ${REG.modules
              .map((mod) => {
                const allowed = STORE.canAccessModule(mod.id);
                const incoming = STORE.getPendingTransfersFor(mod.id).length;
                return `
                <article class="module-card ${allowed ? '' : 'locked-card'}">
                  <div class="module-card-stripe" style="background:${mod.accent}"></div>
                  <div class="module-card-body">
                    <div class="module-card-top">
                      <div class="module-icon-wrap" style="background:${mod.accentBg};color:${mod.accent}">
                        <span class="material-symbols-outlined">${allowed ? mod.icon : 'lock'}</span>
                      </div>
                      <div class="module-meta">
                        <div class="module-cat">${mod.category}</div>
                        <h3 class="module-name">${mod.title}</h3>
                      </div>
                      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
                        <span class="screen-count-badge">${mod.screens.length} layar</span>
                        ${incoming > 0 && allowed ? `<span class="badge-pill badge-green">${incoming} data masuk</span>` : ''}
                      </div>
                    </div>
                    <p class="module-desc">${mod.description}</p>
                    <div class="screen-chips">
                      ${mod.screens
                        .map(
                          (s) =>
                            `<button class="screen-chip" data-jump-mod="${mod.id}" data-jump-screen="${s.id}" ${allowed ? '' : 'disabled'}>${s.label}</button>`
                        )
                        .join('')}
                    </div>
                  </div>
                  <div class="module-card-foot">
                    <span class="design-tag">
                      <span class="material-symbols-outlined" style="font-size:15px">${allowed ? 'check_circle' : 'lock'}</span>
                      ${allowed ? (isCloud ? 'Tersinkronisasi Cloud' : 'Tersinkronisasi Lokal') : `Terkunci (${role.badge})`}
                    </span>
                    <button class="open-mod-btn" style="background:${allowed ? mod.accent : '#64748b'}" data-jump-mod="${mod.id}">
                      ${allowed ? 'Buka Modul' : 'Akses Dibatasi'}
                      <span class="material-symbols-outlined" style="font-size:16px">${allowed ? 'arrow_forward' : 'lock'}</span>
                    </button>
                  </div>
                </article>`;
              })
              .join('')}
          </div>
        </section>
      </div>
    `;

    const bind = (id, fn) => { const n = document.getElementById(id); if (n) n.addEventListener('click', fn); };
    bind('btnHomeOpenSettings', () => openSettings('school'));
    bind('btnHomeOpenPipeline', () => openSettings('pipeline'));
    bind('btnHomeConnectCloud', () => openCloudModal());
    bind('btnHomeOpenSecurity', () => openSettings('security'));
    bind('btnHomeRefreshCloud', () => refreshFromServer());
  }

  async function refreshFromServer() {
    if (!API.isCloudMode()) return;
    try {
      showToast('Menyegarkan data terbaru dari Google Sheets...');
      const fresh = await API.call('app.boot', { _fresh: true });
      API.saveSession(API.getToken(), fresh.me, fresh);
      STORE.hydrateFromServer(fresh);
      showToast(`Data diperbarui dari server (${API.lastMs} ms).`);
    } catch (err) {
      showToast('Gagal menyegarkan: ' + (err && err.message));
    }
  }

  async function loadSecurityData(forceFresh) {
    if (!API.isCloudMode()) return;
    const role = STORE.getActiveRole();
    if (!role.canManageUsers) return;
    ui.securityLoading = true;
    renderSettings();
    try {
      const res = await API.call('batch', {
        calls: [
          { action: 'users.list', payload: forceFresh ? { _fresh: true } : {} },
          { action: 'secrets.status', payload: {} },
          { action: 'audit.list', payload: forceFresh ? { _fresh: true } : {} }
        ]
      });
      ui.cloudUsers = (res[0] && res[0].ok && res[0].data) || [];
      ui.cloudSecrets = (res[1] && res[1].ok && res[1].data) || [];
      ui.cloudAudit = (res[2] && res[2].ok && res[2].data) || [];
      ui.securityLoadedOnce = true;
    } catch (err) {
      showToast('Gagal memuat data keamanan: ' + (err && err.message));
    } finally {
      ui.securityLoading = false;
      renderSettings();
    }
  }

  // =========================================================================
  // PENGATURAN TERPUSAT (7 TAB — TERMASUK KEAMANAN, AKUN & AUDIT CLOUD)
  // =========================================================================
  function renderSettings() {
    const st = STORE.getState();
    const role = STORE.getActiveRole();
    const isCloud = API.isCloudMode();
    const readOnly = !role.canEditGlobalSettings;

    const tabs = [
      { id: 'school', label: '1. Profil & Kop', icon: 'account_balance' },
      { id: 'officials', label: '2. Pejabat & SDM', icon: 'groups' },
      { id: 'budget', label: '3. Anggaran BOSP', icon: 'payments' },
      { id: 'numbering', label: '4. Penomoran & QR', icon: 'qr_code_2' },
      { id: 'pipeline', label: '5. Alur Data', icon: 'sync_alt' },
      { id: 'appearance', label: '6. Tema & Notif', icon: 'palette' },
      { id: 'security', label: '7. Cloud, Akun & Audit', icon: 'verified_user' }
    ];

    let bodyHtml = '';

    if (ui.settingsTab === 'school') {
      const s = st.school;
      bodyHtml = `
        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Profil &amp; Kop Resmi Sekolah (Single Source of Truth)</h2>
              <p>Tersimpan di ${isCloud ? '<strong>Google Sheets (Tab Pengaturan)</strong>' : 'browser lokal'} dan langsung menyelaraskan seluruh 44 layar modul.</p>
            </div>
            <button class="btn-primary" id="btnSaveSchool" ${readOnly ? 'disabled' : ''}>
              <span class="material-symbols-outlined" style="font-size:16px">save</span>
              Simpan &amp; Sinkronkan
            </button>
          </div>
          <form class="form-grid" id="formSchool">
            ${fieldInput('namaSekolah', 'Nama Sekolah', s.namaSekolah, readOnly)}
            ${fieldInput('singkatan', 'Singkatan / Kode Sekolah', s.singkatan, readOnly)}
            ${fieldInput('npsn', 'NPSN', s.npsn, readOnly)}
            ${fieldInput('dinas', 'Instansi / Dinas Pendidikan', s.dinas, readOnly)}
            ${fieldInput('kopBaris1', 'Kop Surat — Baris 1 (Pemda)', s.kopBaris1, readOnly)}
            ${fieldInput('kopBaris2', 'Kop Surat — Baris 2 (Dinas)', s.kopBaris2, readOnly)}
            ${fieldInput('alamat', 'Alamat Lengkap Sekolah', s.alamat, readOnly)}
            ${fieldInput('telepon', 'Telepon Sekolah', s.telepon, readOnly)}
            ${fieldInput('email', 'Email Resmi Sekolah', s.email, readOnly)}
            <div class="field-group">
              <label for="inputLogoFile">Logo Daerah / Sekolah — Kiri Kop (PNG/JPG)</label>
              <div style="display:flex;gap:8px;align-items:center">
                <input id="inputLogoFile" type="file" accept="image/*" ${readOnly ? 'disabled' : ''} style="flex:1" />
                ${s.logoDataUrl && !readOnly ? '<button type="button" class="btn-danger" id="btnRemoveLogo">Hapus</button>' : ''}
              </div>
            </div>
            <div class="field-group">
              <label for="inputLogoKananFile">Logo Kanan Kop / Tut Wuri Handayani (PNG/JPG)</label>
              <div style="display:flex;gap:8px;align-items:center">
                <input id="inputLogoKananFile" type="file" accept="image/*" ${readOnly ? 'disabled' : ''} style="flex:1" />
                ${s.logoKananDataUrl && !readOnly ? '<button type="button" class="btn-danger" id="btnRemoveLogoKanan">Hapus</button>' : ''}
              </div>
            </div>
          </form>
          <div class="kop-preview-box">
            <div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:10px">Pratinjau Kop Resmi Terpadu</div>
            <div class="kop-header">
              <div class="kop-logo">${s.logoDataUrl ? `<img src="${s.logoDataUrl}" alt="Logo Daerah" />` : 'LOGO'}</div>
              <div class="kop-text">
                <div class="l1">${escapeHtml(s.kopBaris1)}</div>
                <div class="l2">${escapeHtml(s.kopBaris2)}</div>
                <div class="l3">${escapeHtml((s.namaSekolah || '').toUpperCase())}</div>
                <div class="l4">${escapeHtml(s.alamat)} • NPSN: ${escapeHtml(s.npsn)} • Email: ${escapeHtml(s.email)}</div>
              </div>
              <div class="kop-logo">${s.logoKananDataUrl ? `<img src="${s.logoKananDataUrl}" alt="Logo Tut Wuri Handayani" />` : '<span style="font-size:9px;text-align:center;line-height:1.15">TUT WURI</span>'}</div>
            </div>
          </div>
        </div>
      `;
    } else if (ui.settingsTab === 'officials') {
      const o = st.officials;
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="section-card">
            <div class="section-head">
              <div>
                <h2>Pejabat Penandatangan Dokumen Resmi</h2>
                <p>Digunakan otomatis oleh layar cetak Amprah, Kwitansi, F4 Belanja, KIR SIBAS, Surat Keluar, dan Identitas PBD.</p>
              </div>
              <button class="btn-primary" id="btnSaveOfficials" ${readOnly ? 'disabled' : ''}>
                <span class="material-symbols-outlined" style="font-size:16px">save</span>
                Simpan Pejabat
              </button>
            </div>
            <form class="form-grid" id="formOfficials">
              ${fieldInput('kepalaSekolah', 'Nama Kepala Sekolah', o.kepalaSekolah, readOnly)}
              ${fieldInput('nipKepsek', 'NIP Kepala Sekolah', o.nipKepsek, readOnly)}
              ${fieldInput('bendahara', 'Nama Bendahara BOSP', o.bendahara, readOnly)}
              ${fieldInput('nipBendahara', 'NIP Bendahara BOSP', o.nipBendahara, readOnly)}
              ${fieldInput('pengurusBarang', 'Nama Pengurus Barang (SIBAS)', o.pengurusBarang, readOnly)}
              ${fieldInput('nipPengurusBarang', 'NIP Pengurus Barang', o.nipPengurusBarang, readOnly)}
              ${fieldInput('ketuaKomite', 'Ketua Komite Sekolah', o.ketuaKomite, readOnly)}
              ${fieldInput('operatorTu', 'Operator Sekolah / Tata Usaha', o.operatorTu, readOnly)}
            </form>
          </div>
          <div class="section-card">
            <div class="section-head">
              <div>
                <h2>Master Pegawai &amp; PTK Terpadu (${st.employees.length} Orang)</h2>
                <p>Menyatukan Daftar Pegawai Amprah dengan Data PTK Sekolah (KKG/KKKS) dan Penanggung Jawab Ruangan SIBAS.</p>
              </div>
            </div>
            ${
              !readOnly
                ? `<form id="formAddEmployee" class="form-grid" style="margin-bottom:16px;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px">
                    <div class="field-group"><label>Nama Lengkap &amp; Gelar</label><input name="nama" required placeholder="Contoh: Dewi Lestari, S.Pd." /></div>
                    <div class="field-group"><label>NIP / NUPTK</label><input name="nip" placeholder="19900101 202012 2 001 atau -" /></div>
                    <div class="field-group"><label>Jabatan di Sekolah</label><input name="jabatan" required placeholder="Guru Kelas III" /></div>
                    <div class="field-group"><label>Status</label><select name="status"><option>PNS</option><option>PPPK</option><option>Honorer</option></select></div>
                    <div class="field-group"><label>Golongan</label><input name="golongan" placeholder="III/c atau IX" /></div>
                    <div class="field-group"><label>Peran di Gugus KKG/KKKS</label><input name="peranGugus" placeholder="Anggota KKG" /></div>
                    <div style="display:flex;align-items:flex-end"><button type="submit" class="btn-primary" style="width:100%;justify-content:center">Tambah Pegawai</button></div>
                  </form>`
                : ''
            }
            <div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>Nama</th><th>NIP</th><th>Jabatan</th><th>Status</th><th>Peran Gugus</th>${readOnly ? '' : '<th>Aksi</th>'}</tr></thead>
                <tbody>
                  ${st.employees
                    .map(
                      (emp) => `<tr>
                        <td><strong>${escapeHtml(emp.nama)}</strong></td>
                        <td>${escapeHtml(emp.nip || '-')}</td>
                        <td>${escapeHtml(emp.jabatan)}</td>
                        <td><span class="badge-pill ${emp.status === 'PNS' ? 'badge-blue' : emp.status === 'PPPK' ? 'badge-green' : 'badge-amber'}">${escapeHtml(emp.status || '-')} ${escapeHtml(emp.golongan || '')}</span></td>
                        <td>${escapeHtml(emp.peranGugus || '-')}</td>
                        ${readOnly ? '' : `<td><button type="button" class="btn-danger" data-del-emp="${emp.id}">Hapus</button></td>`}
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (ui.settingsTab === 'budget') {
      const b = st.budget;
      const total = STORE.getTotalPagu(b);
      bodyHtml = `
        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Tahun Anggaran Aktif &amp; Pagu BOSP Lintas Modul</h2>
              <p>Tersinkronisasi ke Generator PBD, e-RKAS, Daftar Belanja, Amprah, dan SIBAS.</p>
            </div>
            <button class="btn-primary" id="btnSaveBudget" ${readOnly ? 'disabled' : ''}>Simpan Anggaran</button>
          </div>
          <form class="form-grid" id="formBudget">
            ${fieldInput('tahunAnggaran', 'Tahun Anggaran Aktif', b.tahunAnggaran, readOnly)}
            <div class="field-group">
              <label for="f_semesterAktif">Tahap / Semester Aktif</label>
              <select id="f_semesterAktif" name="semesterAktif" ${readOnly ? 'disabled' : ''}>
                <option value="Tahap 1 (Jan–Jun)" ${b.semesterAktif === 'Tahap 1 (Jan–Jun)' ? 'selected' : ''}>Tahap 1 (Jan–Jun)</option>
                <option value="Tahap 2 (Jul–Des)" ${b.semesterAktif === 'Tahap 2 (Jul–Des)' ? 'selected' : ''}>Tahap 2 (Jul–Des)</option>
              </select>
            </div>
            ${fieldNumber('paguReguler', 'Pagu BOSP Reguler (Rp)', b.paguReguler, readOnly)}
            ${fieldNumber('paguKinerja', 'Pagu BOSP Kinerja (Rp)', b.paguKinerja, readOnly)}
            ${fieldNumber('paguDaerah', 'Pagu BOSP Daerah (Rp)', b.paguDaerah, readOnly)}
            ${fieldNumber('silpa', 'SiLPA Tahun Sebelumnya (Rp)', b.silpa, readOnly)}
          </form>
          <div style="margin-top:16px;padding:15px 18px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
            <div>
              <div style="font-size:11px;font-weight:700;color:#1e40af;text-transform:uppercase">Total Pagu Tersedia TA ${escapeHtml(b.tahunAnggaran)}</div>
              <div style="font-size:23px;font-weight:800;color:#0b1c36">${STORE.formatRupiah(total)}</div>
            </div>
          </div>
        </div>
      `;
    } else if (ui.settingsTab === 'numbering') {
      const n = st.numbering;
      bodyHtml = `
        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Pusat Format Penomoran Dokumen &amp; Verifikasi QR</h2>
              <p>Token: <code>{NO}</code>, <code>{SINGKATAN}</code>, <code>{KLAS}</code>, <code>{RUANG}</code>, <code>{BLN}</code>, <code>{BLN_RM}</code>, <code>{THN}</code>.</p>
            </div>
            <button class="btn-primary" id="btnSaveNumbering" ${readOnly ? 'disabled' : ''}>Simpan Pola</button>
          </div>
          <form class="form-grid" id="formNumbering">
            ${fieldInput('polaSurat', 'Pola Nomor Surat Dinas', n.polaSurat, readOnly)}
            ${fieldInput('polaKwitansi', 'Pola Nomor Kwitansi / BPU', n.polaKwitansi, readOnly)}
            ${fieldInput('polaInventaris', 'Pola Kode Inventaris / KIR', n.polaInventaris, readOnly)}
            ${fieldInput('polaArsipRkas', 'Pola Nomor Arsip e-RKAS', n.polaArsipRkas, readOnly)}
            ${fieldInput('urlQrVerifikasi', 'URL Frontend QR Verifikasi', n.urlQrVerifikasi, readOnly)}
          </form>
          <div style="margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
            ${previewCard('Nomor Surat', STORE.previewNumber(n.polaSurat))}
            ${previewCard('Kwitansi / BPU', STORE.previewNumber(n.polaKwitansi))}
            ${previewCard('Inventaris SIBAS', STORE.previewNumber(n.polaInventaris))}
            ${previewCard('Arsip e-RKAS', STORE.previewNumber(n.polaArsipRkas))}
          </div>
        </div>
      `;
    } else if (ui.settingsTab === 'pipeline') {
      const transfers = st.pipeline.transfers;
      bodyHtml = `
        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Jembatan Alur Data Antar-Modul (Data Pipeline)</h2>
              <p>Kirim dan impor data lintas modul (tersimpan di Google Sheets saat Cloud Mode aktif).</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-secondary" data-open-pipe-send="pbd-to-erkas">+ PBD → e-RKAS</button>
              <button class="btn-secondary" data-open-pipe-send="belanja-to-sibas">+ Belanja → SIBAS</button>
              <button class="btn-secondary" data-open-pipe-send="amprah-to-bku">+ Amprah → BKU</button>
            </div>
          </div>
          <div class="toggle-card" style="margin-bottom:14px">
            <div>
              <div style="font-weight:700;font-size:13px">Aktifkan Tombol Kirim &amp; Impor Lintas Modul di Subbar</div>
              <div style="font-size:12px;color:#475569">Menampilkan tombol kontekstual di bilah sub-layar modul terkait.</div>
            </div>
            <input type="checkbox" id="chkPipelineEnabled" ${st.pipeline.enabled ? 'checked' : ''} ${readOnly ? 'disabled' : ''} />
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Alur</th><th>Uraian &amp; Kode</th><th>Vol</th><th>Nominal</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                ${
                  transfers.length === 0
                    ? '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:22px">Belum ada antrean transfer.</td></tr>'
                    : transfers
                        .map((t) => {
                          const fm = STORE.PIPELINE_FLOWS[t.flow];
                          return `<tr>
                            <td><span class="badge-pill badge-blue">${escapeHtml(fm ? fm.label : t.flow)}</span></td>
                            <td><strong>${escapeHtml(t.title)}</strong><div style="font-size:11px;color:#64748b">${escapeHtml(t.code)} • ${escapeHtml(t.createdAt)}</div></td>
                            <td>${escapeHtml(t.qty)}</td>
                            <td><strong>${STORE.formatRupiah(t.amount)}</strong></td>
                            <td><span class="badge-pill ${t.status === 'diimpor' ? 'badge-green' : 'badge-amber'}">${t.status === 'diimpor' ? 'Sudah Diimpor' : 'Siap Impor'}</span></td>
                            <td style="white-space:nowrap;display:flex;gap:6px">
                              <button type="button" class="btn-secondary" style="padding:5px 9px;font-size:11.5px" data-go-target-mod="${t.toModule}" data-go-target-scr="${t.toScreen}">Buka</button>
                              ${readOnly ? '' : `<button type="button" class="btn-danger" data-del-transfer="${t.id}">Hapus</button>`}
                            </td>
                          </tr>`;
                        })
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (ui.settingsTab === 'appearance') {
      bodyHtml = `
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="section-card">
            <div class="section-head">
              <div>
                <h2>Harmonisasi Tema Visual 7 Modul</h2>
                <p>Pilih antara mempertahankan warna asli tiap modul atau menyeragamkan ke Biru Institusional SIMAS.</p>
              </div>
            </div>
            <div class="theme-choice-grid">
              <button type="button" class="theme-card ${st.appearance.themeMode === 'module' ? 'active' : ''}" data-set-theme="module" ${readOnly ? 'disabled' : ''}>
                <div style="font-weight:800;font-size:14px;margin-bottom:4px">Identitas Asli Tiap Modul (Default)</div>
                <div style="font-size:12px;color:#475569">Mempertahankan palet asli tiap modul (termasuk Editorial Deep Teal Amprah).</div>
              </button>
              <button type="button" class="theme-card ${st.appearance.themeMode === 'unified' ? 'active' : ''}" data-set-theme="unified" ${readOnly ? 'disabled' : ''}>
                <div style="font-weight:800;font-size:14px;margin-bottom:4px">Tema Institusional Seragam (Biru SIMAS)</div>
                <div style="font-size:12px;color:#475569">Menyelaraskan warna dasar &amp; tipografi seluruh 7 modul ke Biru Institusional.</div>
              </button>
            </div>
            <div class="toggle-card" style="margin-top:12px">
              <div>
                <div style="font-weight:700;font-size:13px">Tampilkan Lencana "Tersinkronisasi Global" di Layar Pengaturan Bawaan</div>
                <div style="font-size:12px;color:#475569">Pintasan kecil di pojok kanan bawah halaman pengaturan asli modul.</div>
              </div>
              <input type="checkbox" id="chkShowSyncBanner" ${st.appearance.showSyncBanner ? 'checked' : ''} ${readOnly ? 'disabled' : ''} />
            </div>
          </div>

          <div class="section-card">
            <div class="section-head">
              <div>
                <h2>Preferensi Notifikasi &amp; Cadangan JSON</h2>
                <p>Atur pengingat operasional atau ekspor cadangan konfigurasi.</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn-secondary" id="btnExportJson">Ekspor JSON</button>
                ${
                  !isCloud
                    ? `<label class="btn-secondary" style="cursor:pointer">Impor JSON<input type="file" id="inputImportJson" accept="application/json" style="display:none" /></label>
                       <button type="button" class="btn-danger" id="btnResetDefaults">Bersihkan Data Lokal (Mulai dari Nol)</button>`
                    : ''
                }
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px">
              ${notifToggle('kkgReminderH1', 'Pengingat H-1 Kegiatan KKG & KKKS', 'Notifikasi 1 hari sebelum rapat gugus.', st.notifications.kkgReminderH1, readOnly)}
              ${notifToggle('bkuMonthlyDue', 'Pengingat Tutup Buku BKU Bulanan', 'Peringatan setiap tanggal 28 bulan berjalan.', st.notifications.bkuMonthlyDue, readOnly)}
              ${notifToggle('rkasVerificationAlert', 'Status Pengesahan Verifikator e-RKAS', 'Info perubahan status pengesahan Dinas.', st.notifications.rkasVerificationAlert, readOnly)}
              ${notifToggle('sibasAuditReminder', 'Audit Kondisi Aset SIBAS Semesteran', 'Pengingat pemutakhiran KIR per ruangan.', st.notifications.sibasAuditReminder, readOnly)}
            </div>
          </div>
        </div>
      `;
    } else {
      // TAB 7: Cloud Google Sheets, Manajemen Akun, Rahasia Script Properties & Log Audit
      bodyHtml = renderSecurityTabHtml(role, isCloud);
    }

    el.settingsView.innerHTML = `
      <div class="portal-container">
        <section class="section-card" style="background:linear-gradient(120deg,#0b1c36,#1e3a8a);color:#fff;border:none">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
            <div>
              <div style="font-size:11px;color:#86efac;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px">
                ${isCloud ? '🔒 Penyimpanan Cloud Google Sheets Aktif' : 'Mode Lokal / Siap Deploy ke Google Sheets + GitHub Pages'}
              </div>
              <h1 style="margin:0 0 4px;font-size:21px;font-weight:800">Pengaturan Terpusat &amp; Keamanan SIMAS</h1>
              <p style="margin:0;color:#dbeafe;font-size:12.5px;max-width:740px">
                Role Aktif: <strong>${escapeHtml(role.name)}</strong> (${escapeHtml(role.userName)}).
                ${readOnly ? '<span style="color:#fde68a"> Akses Baca Saja untuk pengaturan global.</span>' : ''}
              </p>
            </div>
            <button class="btn-secondary" id="btnSettingsBackHome">
              <span class="material-symbols-outlined" style="font-size:16px">arrow_back</span>
              Kembali ke Beranda
            </button>
          </div>
        </section>

        <div>
          <div class="tabs-bar">
            ${tabs
              .map(
                (t) => `
              <button class="tab-trigger ${ui.settingsTab === t.id ? 'active' : ''}" data-stab="${t.id}">
                <span class="material-symbols-outlined" style="font-size:16px">${t.icon}</span>
                ${t.label}
              </button>`
              )
              .join('')}
          </div>
          ${bodyHtml}
        </div>
      </div>
    `;

    bindSettingsEvents();
  }

  function renderSecurityTabHtml(role, isCloud) {
    if (!isCloud) {
      return `
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="section-card">
            <div class="section-head">
              <div>
                <h2>Hubungkan ke Google Apps Script + Google Sheets</h2>
                <p>Saat ini aplikasi berjalan di Mode Lokal (<code>localStorage</code>). Hubungkan URL <code>/exec</code> backend aman Anda untuk mengaktifkan penyimpanan Google Drive sekolah, login akun hash+salt, token HMAC, dan log audit.</p>
              </div>
              <button type="button" class="btn-primary" id="btnOpenCloudFromSec">
                <span class="material-symbols-outlined" style="font-size:16px">cloud_upload</span>
                Hubungkan URL /exec GAS
              </button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">
              <div style="padding:13px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px">
                <strong>1. Backend Siap Salin</strong><br/>5 berkas di folder <code>backend-gas/</code> (nol rahasia literal, auto-setup spreadsheet &amp; Script Properties).
              </div>
              <div style="padding:13px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px">
                <strong>2. Frontend Bersih (R11)</strong><br/><code>assets/config.js</code> hanya memuat <code>GAS_API_URL</code>. Folder <code>backend-gas/</code> dikecualikan di <code>.gitignore</code>.
              </div>
              <div style="padding:13px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px">
                <strong>3. Panduan Lengkap</strong><br/>Baca <code>PANDUAN_DEPLOY_AMAN.md</code> untuk langkah instalasi Apps Script &amp; GitHub Pages.
              </div>
            </div>
          </div>

          <div class="section-card">
            <div class="section-head">
              <div>
                <h2>Matriks Role SSO &amp; Isolasi KKG/KKKS (Simulasi Mode Lokal)</h2>
                <p>Klik "Uji Role" untuk mensimulasikan pembatasan akses masing-masing role sebelum online.</p>
              </div>
            </div>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>Role</th><th>Ruang Lingkup</th><th>Modul Diizinkan</th><th>Uji</th></tr></thead>
                <tbody>
                  ${STORE.ROLES.map(
                    (r) => `<tr>
                      <td><strong>${escapeHtml(r.name)}</strong></td>
                      <td><span class="badge-pill ${r.id === 'anggota-gugus' ? 'badge-red' : 'badge-blue'}">${escapeHtml(r.scope)}</span></td>
                      <td>${r.allowedModules.map((id) => (getModule(id) ? getModule(id).shortTitle : id)).join(', ')}</td>
                      <td><button type="button" class="${r.id === role.id ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px;font-size:11.5px" data-switch-role="${r.id}">${r.id === role.id ? 'Aktif' : 'Uji Role'}</button></td>
                    </tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (!role.canManageUsers) {
      return `
        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Status Sesi Cloud Aman</h2>
              <p>Anda masuk sebagai <strong>${escapeHtml(role.userName)}</strong> (${escapeHtml(role.name)}). Manajemen akun pengguna, rahasia Script Properties, dan Log Audit hanya dapat diakses oleh Admin/Operator atau Kepala Sekolah.</p>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn-secondary" id="btnSecRefreshCloud">Segarkan Data</button>
              <button type="button" class="btn-danger" id="btnSecLogout">Keluar &amp; Cabut Sesi</button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div style="display:flex;flex-direction:column;gap:16px">
        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Status Penyimpanan Google Sheets &amp; Sesi</h2>
              <p>URL: <code>${escapeHtml(API.getUrl())}</code> • Versi Backend: <strong>${escapeHtml(API.serverVersion || '2.0')}</strong> • Latensi terakhir: <strong>${API.lastMs} ms</strong></p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn-secondary" id="btnSecReloadAll">Muat Ulang Akun &amp; Audit</button>
              <button type="button" class="btn-secondary" id="btnOpenCloudFromSec">Ganti URL Server</button>
              <button type="button" class="btn-danger" id="btnSecLogout">Keluar &amp; Cabut Sesi</button>
            </div>
          </div>
        </div>

        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Manajemen Akun Pengguna (Hash + Salt per Pengguna)</h2>
              <p>Buat akun untuk Kepala Sekolah, Bendahara, Pengurus Barang, Tata Usaha, Verifikator Dinas, atau Anggota Gugus KKG/KKKS (terisolasi).</p>
            </div>
          </div>
          <form id="formCreateUser" class="form-grid" style="margin-bottom:16px;padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px">
            <div class="field-group"><label>Username (huruf kecil/angka)</label><input name="username" required minlength="3" placeholder="contoh: bendahara" /></div>
            <div class="field-group"><label>Nama Lengkap</label><input name="nama" required placeholder="Masukkan nama lengkap pengguna" /></div>
            <div class="field-group"><label>Role Akses</label>
              <select name="role">
                ${STORE.ROLES.map((r) => `<option value="${r.id}">${escapeHtml(r.name)}</option>`).join('')}
              </select>
            </div>
            <div class="field-group"><label>Kata Sandi Awal (min. 8 karakter)</label><input name="password" type="password" required minlength="8" placeholder="Minimal 8 karakter" /></div>
            <div style="display:flex;align-items:flex-end"><button type="submit" class="btn-primary" style="width:100%;justify-content:center">Buat Akun Aman</button></div>
          </form>

          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Username</th><th>Nama</th><th>Role</th><th>Status</th><th>Terakhir Masuk</th><th>Aksi</th></tr></thead>
              <tbody>
                ${
                  ui.securityLoading
                    ? '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b">Memuat daftar akun...</td></tr>'
                    : ui.cloudUsers.length === 0
                      ? '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b">Belum ada akun reguler (saat ini baru menggunakan admin_darurat). Silakan buat akun di atas.</td></tr>'
                      : ui.cloudUsers
                          .map(
                            (u) => `<tr>
                              <td><code>${escapeHtml(u.username)}</code></td>
                              <td><strong>${escapeHtml(u.nama)}</strong></td>
                              <td><span class="badge-pill ${u.role === 'anggota-gugus' ? 'badge-red' : 'badge-blue'}">${escapeHtml(u.roleName)}</span></td>
                              <td><span class="badge-pill ${u.aktif ? 'badge-green' : 'badge-red'}">${u.aktif ? 'Aktif' : 'Nonaktif'}</span></td>
                              <td>${escapeHtml(u.terakhir_masuk || '-')}</td>
                              <td style="white-space:nowrap;display:flex;gap:6px">
                                <button type="button" class="btn-secondary" style="padding:4px 9px;font-size:11.5px" data-toggle-user="${u.id}">${u.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button>
                                <button type="button" class="btn-secondary" style="padding:4px 9px;font-size:11.5px" data-reset-user="${u.id}">Reset Sandi</button>
                              </td>
                            </tr>`
                          )
                          .join('')
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Kunci Rahasia Integrasi (Script Properties — Allowlist &amp; Tersamar)</h2>
              <p>Nilai rahasia tidak pernah keluar dari Script Properties. Biarkan kosong jika tidak ingin mengubah; ketik <code>__HAPUS__</code> untuk menghapus.</p>
            </div>
            <button type="button" class="btn-primary" id="btnSaveSecrets">Simpan Rahasia</button>
          </div>
          <form id="formSecrets" class="form-grid">
            ${(ui.cloudSecrets || [])
              .map(
                (s) => `<div class="field-group">
                  <label>${escapeHtml(s.label)} (${s.ada ? `<span style="color:#15803d">Terpasang: ${escapeHtml(s.tersamar)}</span>` : '<span style="color:#64748b">Belum diisi</span>'})</label>
                  <input name="${escapeHtml(s.key)}" type="password" autocomplete="new-password" placeholder="Kosongkan agar tetap, atau isi nilai baru" />
                </div>`
              )
              .join('')}
          </form>
        </div>

        <div class="section-card">
          <div class="section-head">
            <div>
              <h2>Log Audit Keamanan (60 Aktivitas Terakhir — Terredaksi Otomatis)</h2>
              <p>Mencatat seluruh login, percobaan gagal, perubahan pengaturan, Master SDM, dan manajemen akun tanpa membocorkan sandi/token.</p>
            </div>
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Waktu</th><th>Pengguna</th><th>Role</th><th>Aksi</th><th>Status</th><th>Ringkasan</th></tr></thead>
              <tbody>
                ${
                  ui.cloudAudit.length === 0
                    ? '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b">Belum ada catatan audit.</td></tr>'
                    : ui.cloudAudit
                        .map(
                          (a) => `<tr>
                            <td style="white-space:nowrap">${escapeHtml(a.waktu)}</td>
                            <td><code>${escapeHtml(a.actor)}</code></td>
                            <td>${escapeHtml(a.role)}</td>
                            <td><strong>${escapeHtml(a.aksi)}</strong></td>
                            <td><span class="badge-pill ${a.status === 'OK' ? 'badge-green' : 'badge-red'}">${escapeHtml(a.status)}</span></td>
                            <td style="font-size:11.5px;color:#475569;max-width:340px;overflow:hidden;text-overflow:ellipsis">${escapeHtml(a.ringkasan)}</td>
                          </tr>`
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function fieldInput(name, label, val, disabled) {
    return `<div class="field-group"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" type="text" value="${escapeHtml(val)}" ${disabled ? 'disabled' : ''} /></div>`;
  }
  function fieldNumber(name, label, val, disabled) {
    return `<div class="field-group"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" type="number" min="0" step="1000" value="${Number(val) || 0}" ${disabled ? 'disabled' : ''} /></div>`;
  }
  function previewCard(title, value) {
    return `<div style="padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0"><div style="font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase">${title}</div><div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:4px;font-family:monospace">${escapeHtml(value)}</div></div>`;
  }
  function notifToggle(key, title, desc, checked, disabled) {
    return `<div class="toggle-card"><div><div style="font-weight:700;font-size:12.5px">${title}</div><div style="font-size:11.5px;color:#475569">${desc}</div></div><input type="checkbox" data-notif-key="${key}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''} /></div>`;
  }

  async function runSave(actionFn, successMsg) {
    try {
      await actionFn();
      showToast(successMsg);
    } catch (err) {
      showToast('Gagal menyimpan: ' + ((err && err.message) || 'Terjadi kesalahan'));
    }
  }

  function bindSettingsEvents() {
    const on = (id, ev, fn) => { const n = document.getElementById(id); if (n) n.addEventListener(ev, fn); };

    on('btnSettingsBackHome', 'click', () => openHome());
    on('btnOpenCloudFromSec', 'click', () => openCloudModal());
    on('btnSecRefreshCloud', 'click', () => refreshFromServer());
    on('btnSecReloadAll', 'click', () => loadSecurityData(true));
    on('btnSecLogout', 'click', () => doLogout());

    on('btnSaveSchool', 'click', () => {
      const fd = new FormData(document.getElementById('formSchool'));
      const patch = {};
      fd.forEach((v, k) => (patch[k] = String(v).trim()));
      runSave(() => STORE.updateSection('school', patch), 'Profil & Kop Sekolah tersimpan & disinkronkan!');
    });

    on('inputLogoFile', 'change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressed = await STORE.compressLogoFile(file, 18000);
        await runSave(() => STORE.updateSection('school', { logoDataUrl: compressed }), 'Logo sekolah (kiri) berhasil diperbarui.');
      } catch (err) {
        showToast('Gagal memproses logo: ' + ((err && err.message) || 'Format gambar tidak didukung'));
      }
    });

    on('btnRemoveLogo', 'click', () => runSave(() => STORE.updateSection('school', { logoDataUrl: '' }), 'Logo sekolah dihapus.'));

    on('inputLogoKananFile', 'change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressed = await STORE.compressLogoFile(file, 18000);
        await runSave(() => STORE.updateSection('school', { logoKananDataUrl: compressed }), 'Logo kanan kop (Tut Wuri Handayani) berhasil diperbarui.');
      } catch (err) {
        showToast('Gagal memproses logo kanan: ' + ((err && err.message) || 'Format gambar tidak didukung'));
      }
    });

    on('btnRemoveLogoKanan', 'click', () => runSave(() => STORE.updateSection('school', { logoKananDataUrl: '' }), 'Logo kanan kop dikembalikan ke default.'));

    on('btnSaveOfficials', 'click', () => {
      const fd = new FormData(document.getElementById('formOfficials'));
      const patch = {};
      fd.forEach((v, k) => (patch[k] = String(v).trim()));
      runSave(() => STORE.updateSection('officials', patch), 'Data Pejabat Penandatangan disinkronkan!');
    });

    on('formAddEmployee', 'submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runSave(
        () =>
          STORE.addEmployee({
            nama: String(fd.get('nama') || '').trim(),
            nip: String(fd.get('nip') || '-').trim() || '-',
            jabatan: String(fd.get('jabatan') || '').trim(),
            status: String(fd.get('status') || 'PNS'),
            golongan: String(fd.get('golongan') || '-').trim() || '-',
            peranGugus: String(fd.get('peranGugus') || 'Anggota KKG').trim()
          }),
        'Pegawai baru ditambahkan ke Master SDM!'
      );
    });

    on('btnSaveBudget', 'click', () => {
      const fd = new FormData(document.getElementById('formBudget'));
      runSave(
        () =>
          STORE.updateSection('budget', {
            tahunAnggaran: String(fd.get('tahunAnggaran') || '2026').trim(),
            semesterAktif: String(fd.get('semesterAktif') || 'Tahap 1 (Jan–Jun)'),
            paguReguler: Number(fd.get('paguReguler')) || 0,
            paguKinerja: Number(fd.get('paguKinerja')) || 0,
            paguDaerah: Number(fd.get('paguDaerah')) || 0,
            silpa: Number(fd.get('silpa')) || 0
          }),
        'Tahun Anggaran & Pagu BOSP berhasil disimpan!'
      );
    });

    on('btnSaveNumbering', 'click', () => {
      const fd = new FormData(document.getElementById('formNumbering'));
      const patch = {};
      fd.forEach((v, k) => (patch[k] = String(v).trim()));
      runSave(() => STORE.updateSection('numbering', patch), 'Format Penomoran & URL QR disimpan!');
    });

    on('chkPipelineEnabled', 'change', (e) => {
      runSave(() => STORE.updateSection('pipeline', { enabled: e.target.checked }), 'Status Alur Data diperbarui.');
    });

    on('chkShowSyncBanner', 'change', (e) => {
      runSave(() => STORE.updateSection('appearance', { showSyncBanner: e.target.checked }), 'Preferensi lencana diperbarui.');
    });

    on('formCreateUser', 'submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await API.call('users.create', {
          username: String(fd.get('username') || '').trim(),
          nama: String(fd.get('nama') || '').trim(),
          role: String(fd.get('role') || 'anggota-gugus'),
          password: String(fd.get('password') || '')
        });
        showToast('Akun baru berhasil dibuat dengan sandi terenkripsi!');
        e.target.reset();
        loadSecurityData(true);
      } catch (err) {
        showToast('Gagal membuat akun: ' + (err && err.message));
      }
    });

    on('btnSaveSecrets', 'click', async () => {
      const fd = new FormData(document.getElementById('formSecrets'));
      const payload = {};
      fd.forEach((v, k) => (payload[k] = String(v || '').trim()));
      try {
        await API.call('secrets.save', payload);
        showToast('Rahasia Script Properties diperbarui!');
        loadSecurityData(true);
      } catch (err) {
        showToast('Gagal menyimpan rahasia: ' + (err && err.message));
      }
    });

    on('btnExportJson', 'click', () => {
      const blob = new Blob([JSON.stringify(STORE.getState(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `simas-terpadu-config-${STORE.getState().budget.tahunAnggaran || '2026'}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('Cadangan konfigurasi JSON diunduh.');
    });

    on('inputImportJson', 'change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          STORE.replaceAll(JSON.parse(String(reader.result || '{}')));
          showToast('Konfigurasi lokal diimpor!');
        } catch {
          showToast('Berkas JSON tidak valid.');
        }
      };
      reader.readAsText(file);
    });

    on('btnResetDefaults', 'click', () => {
      if (confirm('Bersihkan seluruh data contoh & transaksi lokal di browser agar mulai dari nol?\n(Data Referensi CSV yang sudah Anda unggah tetap aman tidak dihapus)')) {
        STORE.purgeAllLocalSampleData(false);
        showToast('Seluruh data contoh & transaksi lokal berhasil dibersihkan!');
      }
    });
  }

  // =========================================================================
  // NAVIGASI & MODALS
  // =========================================================================
  function openHome(updateHash = true) {
    ui.view = 'home';
    ui.moduleId = null;
    ui.screenId = null;
    el.homeView.classList.remove('hidden');
    el.settingsView.classList.add('hidden');
    el.iframeStage.classList.add('hidden');
    renderTopbar();
    renderSubbar();
    renderHome();
    if (updateHash) history.replaceState(null, '', '#beranda');
  }

  function openSettings(tab, updateHash = true) {
    if (tab) ui.settingsTab = tab;
    ui.view = 'settings';
    ui.moduleId = null;
    ui.screenId = null;
    el.homeView.classList.add('hidden');
    el.settingsView.classList.remove('hidden');
    el.iframeStage.classList.add('hidden');
    renderTopbar();
    renderSubbar();
    renderSettings();
    if (ui.settingsTab === 'security' && API.isCloudMode() && !ui.securityLoadedOnce) {
      loadSecurityData(false);
    }
    if (updateHash) history.replaceState(null, '', `#pengaturan/${ui.settingsTab}`);
  }

  function openModule(moduleId, screenId, updateHash = true) {
    const mod = getModule(moduleId);
    if (!mod) return openHome();
    if (!STORE.canAccessModule(mod.id)) {
      const role = STORE.getActiveRole();
      showToast(`Akses ditolak untuk role "${role.name}" — modul "${mod.shortTitle}" terkunci.`);
      return;
    }

    const scr = getScreen(mod, screenId || mod.defaultScreen);
    const samePresensi =
      mod.id === 'presensi-kegiatan' &&
      el.moduleFrame.dataset.loadedMod === 'presensi-kegiatan' &&
      el.moduleFrame.contentWindow &&
      !el.iframeStage.classList.contains('hidden');

    ui.view = 'module';
    ui.moduleId = mod.id;
    ui.screenId = scr.id;

    el.homeView.classList.add('hidden');
    el.settingsView.classList.add('hidden');
    el.iframeStage.classList.remove('hidden');

    renderTopbar();
    renderSubbar();

    if (samePresensi) {
      el.moduleFrame.contentWindow.postMessage(
        { source: 'SIMAS_SHELL', type: 'SWITCH_PRESENSI_TAB', tab: scr.id },
        '*'
      );
      if (updateHash) history.replaceState(null, '', `#${mod.id}/${scr.id}`);
      return;
    }

    el.iframeLoader.classList.add('visible');
    const cacheBust = '20261223-1';
    el.moduleFrame.dataset.loadedMod = mod.id;
    el.moduleFrame.src = scr.path + (scr.path.includes('?') ? '&' : '?') + 'v=' + cacheBust;
    if (updateHash) history.replaceState(null, '', `#${mod.id}/${scr.id}`);
  }

  async function doLogout() {
    await API.logout();
    STORE.clearServerUser();
    ui.securityLoadedOnce = false;
    showToast('Sesi Anda telah dicabut dengan aman.');
    if (API.isCloudMode()) showLoginGate('');
    else openHome();
  }

  function openCloudModal() {
    el.inputGasUrl.value = API.getUrl() || '';
    el.cloudTestStatus.textContent = '';
    el.cloudModalBackdrop.classList.remove('hidden');
    setTimeout(() => el.inputGasUrl.focus(), 30);
  }

  function closeCloudModal() {
    el.cloudModalBackdrop.classList.add('hidden');
  }

  const PIPELINE_PRESETS = {
    'amprah-to-bku': [],
    'pbd-to-erkas': [],
    'belanja-to-sibas': [],
    'sppd-to-bku': []
  };

  function applyPipelinePreset(flowId, idxStr) {
    const flow = STORE.PIPELINE_FLOWS[flowId];
    const presets = PIPELINE_PRESETS[flowId] || [];
    if (!presets.length || idxStr === '__manual__') {
      el.pfTitle.value = '';
      el.pfCode.value = flow ? flow.defaultCode : '';
      el.pfQty.value = '1 Paket';
      el.pfAmount.value = '0';
      el.pfTitle.focus();
      return;
    }
    const item = presets[Number(idxStr) || 0];
    if (item) {
      el.pfTitle.value = item.title;
      el.pfCode.value = item.code;
      el.pfQty.value = item.qty;
      el.pfAmount.value = String(item.amount);
    }
  }

  function openPipelineModal(flowId) {
    const flow = STORE.PIPELINE_FLOWS[flowId];
    if (!flow) return;
    el.pipelineModalTitle.textContent = flow.label;
    el.pfFlow.value = flow.id;
    el.pfTitle.placeholder = flow.placeholderTitle;
    const presets = PIPELINE_PRESETS[flowId] || [];
    el.pfPresetSelect.innerHTML =
      presets
        .map((p, idx) => `<option value="${idx}">${escapeHtml(p.title)} (${STORE.formatRupiah(p.amount)})</option>`)
        .join('') + `<option value="__manual__">Input Uraian Manual</option>`;
    applyPipelinePreset(flowId, presets.length ? '0' : '__manual__');
    el.pipelineModalBackdrop.classList.remove('hidden');
  }

  function closePipelineModal() {
    el.pipelineModalBackdrop.classList.add('hidden');
  }

  function openSearch() {
    el.searchBackdrop.classList.remove('hidden');
    el.searchInput.value = '';
    renderSearchResults('');
    setTimeout(() => el.searchInput.focus(), 30);
  }

  function closeSearch() {
    el.searchBackdrop.classList.add('hidden');
  }

  function renderSearchResults(query) {
    const q = (query || '').trim().toLowerCase();
    const items = [];
    REG.modules.forEach((mod) => {
      if (!STORE.canAccessModule(mod.id)) return;
      mod.screens.forEach((scr) => {
        const hay = `${mod.title} ${mod.shortTitle} ${mod.category} ${scr.label} ${scr.id}`.toLowerCase();
        if (!q || hay.includes(q)) items.push({ mod, scr });
      });
    });

    if (!items.length) {
      el.searchResults.innerHTML = `<div style="padding:20px;text-align:center;color:#64748b;font-size:13px">Tidak ada layar yang cocok untuk "${escapeHtml(query)}".</div>`;
      return;
    }

    el.searchResults.innerHTML = items
      .slice(0, 24)
      .map(
        ({ mod, scr }) => `
      <button class="search-item" data-search-mod="${mod.id}" data-search-scr="${scr.id}">
        <div style="display:flex;align-items:center;gap:10px">
          <span class="material-symbols-outlined" style="color:${mod.accent};font-size:20px">${scr.icon}</span>
          <div>
            <div class="search-item-title">${scr.label}</div>
            <div class="search-item-mod">${mod.title} • ${mod.category}</div>
          </div>
        </div>
        <span class="material-symbols-outlined" style="color:#94a3b8;font-size:17px">subdirectory_arrow_left</span>
      </button>`
      )
      .join('');
  }

  // =========================================================================
  // GLOBAL EVENT LISTENERS
  // =========================================================================
  el.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    el.loginError.classList.add('hidden');
    el.btnLoginSubmit.disabled = true;
    try {
      const bootData = await API.login(el.loginUsername.value.trim(), el.loginPassword.value);
      STORE.hydrateFromServer(bootData);
      el.loginPassword.value = '';
      hideLoginGate();
      openHome();
      showToast(`Selamat datang, ${bootData.me.nama}! (${API.lastMs} ms)`);
    } catch (err) {
      el.loginError.textContent = (err && err.message) || 'Gagal masuk. Periksa username/sandi Anda.';
      el.loginError.classList.remove('hidden');
    } finally {
      el.btnLoginSubmit.disabled = false;
    }
  });

  el.btnSwitchOfflineDemo.addEventListener('click', () => {
    API.setTemporaryUrl('');
    API.clearSession();
    STORE.clearServerUser();
    hideLoginGate();
    openHome();
    showToast('Kembali ke Mode Lokal.');
  });

  el.btnBrand.addEventListener('click', () => openHome());
  el.btnGlobalSettings.addEventListener('click', () => openSettings());
  el.btnSearch.addEventListener('click', () => openSearch());
  el.btnLogout.addEventListener('click', () => doLogout());
  el.btnCloudStatus.addEventListener('click', () => {
    if (API.isCloudMode()) openSettings('security');
    else openCloudModal();
  });

  el.topbarRoleSelect.addEventListener('change', (e) => {
    STORE.setActiveRole(e.target.value);
    showToast(`Simulasi Role Lokal: ${STORE.getActiveRole().name}`);
    if (ui.view === 'module' && !STORE.canAccessModule(ui.moduleId)) openHome();
  });

  el.menuStrip.addEventListener('click', (e) => {
    if (e.target.closest('[data-nav-home]')) return openHome();
    const modBtn = e.target.closest('[data-module-id]');
    if (modBtn) return openModule(modBtn.getAttribute('data-module-id'));
  });

  el.subbarScreens.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-screen-id]');
    if (!pill || !ui.moduleId) return;
    openModule(ui.moduleId, pill.getAttribute('data-screen-id'));
  });

  el.subbarPipelineSlot.addEventListener('click', async (e) => {
    const sendBtn = e.target.closest('[data-open-pipe-send]');
    if (sendBtn) return openPipelineModal(sendBtn.getAttribute('data-open-pipe-send'));

    const impBtn = e.target.closest('[data-import-incoming]');
    if (impBtn && ui.moduleId) {
      const pending = STORE.getPendingTransfersFor(ui.moduleId, ui.screenId);
      if (!pending.length) return;
      if (el.moduleFrame.contentWindow) {
        el.moduleFrame.contentWindow.postMessage(
          { source: 'SIMAS_SHELL', type: 'INJECT_PIPELINE_ITEMS', items: pending },
          '*'
        );
      }
      for (const p of pending) {
        await STORE.markTransferImported(p.id);
      }
      showToast(`${pending.length} item data berhasil diimpor ke layar aktif!`);
    }
  });

  el.homeView.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump-mod]');
    if (!jump) return;
    openModule(jump.getAttribute('data-jump-mod'), jump.getAttribute('data-jump-screen') || null);
  });

  el.settingsView.addEventListener('click', async (e) => {
    const tab = e.target.closest('[data-stab]');
    if (tab) {
      ui.settingsTab = tab.getAttribute('data-stab');
      history.replaceState(null, '', `#pengaturan/${ui.settingsTab}`);
      renderSettings();
      if (ui.settingsTab === 'security' && API.isCloudMode() && !ui.securityLoadedOnce) loadSecurityData(false);
      return;
    }
    const delEmp = e.target.closest('[data-del-emp]');
    if (delEmp) return runSave(() => STORE.deleteEmployee(delEmp.getAttribute('data-del-emp')), 'Pegawai dihapus.');

    const pipeSend = e.target.closest('[data-open-pipe-send]');
    if (pipeSend) return openPipelineModal(pipeSend.getAttribute('data-open-pipe-send'));

    const goTarget = e.target.closest('[data-go-target-mod]');
    if (goTarget) return openModule(goTarget.getAttribute('data-go-target-mod'), goTarget.getAttribute('data-go-target-scr'));

    const delTr = e.target.closest('[data-del-transfer]');
    if (delTr) return runSave(() => STORE.deleteTransfer(delTr.getAttribute('data-del-transfer')), 'Antrean data dihapus.');

    const themeBtn = e.target.closest('[data-set-theme]');
    if (themeBtn) {
      const mode = themeBtn.getAttribute('data-set-theme');
      return runSave(
        () => STORE.updateSection('appearance', { themeMode: mode }),
        mode === 'unified' ? 'Tema Institusional Seragam diaktifkan!' : 'Tema dikembalikan ke Identitas Asli Tiap Modul.'
      );
    }

    const roleBtn = e.target.closest('[data-switch-role]');
    if (roleBtn) {
      STORE.setActiveRole(roleBtn.getAttribute('data-switch-role'));
      showToast(`Simulasi beralih ke role: ${STORE.getActiveRole().name}`);
      return;
    }

    const toggleUser = e.target.closest('[data-toggle-user]');
    if (toggleUser) {
      try {
        await API.call('users.toggle', { id: toggleUser.getAttribute('data-toggle-user') });
        showToast('Status akun pengguna diperbarui.');
        loadSecurityData(true);
      } catch (err) {
        showToast('Gagal mengubah status akun: ' + (err && err.message));
      }
      return;
    }

    const resetUser = e.target.closest('[data-reset-user]');
    if (resetUser) {
      if (!confirm('Reset kata sandi pengguna ini dan cabut semua sesi aktifnya?')) return;
      try {
        const res = await API.call('users.resetPassword', { id: resetUser.getAttribute('data-reset-user') });
        alert(`Kata sandi baru untuk "${res.username}":\n\n${res.sandiSementara}\n\nCatat dan serahkan secara aman (hanya tampil sekali).`);
        loadSecurityData(true);
      } catch (err) {
        showToast('Gagal mereset sandi: ' + (err && err.message));
      }
    }
  });

  el.settingsView.addEventListener('change', (e) => {
    const notif = e.target.closest('[data-notif-key]');
    if (notif) {
      const patch = {};
      patch[notif.getAttribute('data-notif-key')] = notif.checked;
      runSave(() => STORE.updateSection('notifications', patch), 'Preferensi notifikasi diperbarui.');
    }
  });

  // Cloud Connect Modal
  el.btnCloseCloudModal.addEventListener('click', closeCloudModal);
  el.cloudModalBackdrop.addEventListener('click', (e) => { if (e.target === el.cloudModalBackdrop) closeCloudModal(); });
  el.btnDisconnectCloud.addEventListener('click', () => {
    API.setTemporaryUrl('');
    API.clearSession();
    STORE.clearServerUser();
    closeCloudModal();
    openHome();
    showToast('Terputus dari server sementara (Mode Lokal aktif).');
  });
  el.cloudConnectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = el.inputGasUrl.value.trim();
    el.cloudTestStatus.textContent = 'Menguji koneksi ke Google Apps Script...';
    el.btnTestConnectCloud.disabled = true;
    try {
      const pong = await API.ping(url);
      if (!pong || !pong.ok) throw new Error((pong && pong.error && pong.error.message) || 'Respon ping tidak valid.');
      API.setTemporaryUrl(url);
      closeCloudModal();
      showToast('Terhubung ke backend GAS! Silakan login.');
      showLoginGate('');
    } catch (err) {
      el.cloudTestStatus.innerHTML = `<span style="color:#991b1b;font-weight:600">Gagal terhubung: ${escapeHtml((err && err.message) || 'Periksa URL /exec')}</span>`;
    } finally {
      el.btnTestConnectCloud.disabled = false;
    }
  });

  // Pipeline Modal
  el.pfPresetSelect.addEventListener('change', () => applyPipelinePreset(el.pfFlow.value, el.pfPresetSelect.value));
  el.btnClosePipelineModal.addEventListener('click', closePipelineModal);
  el.btnCancelPipelineModal.addEventListener('click', closePipelineModal);
  el.pipelineModalBackdrop.addEventListener('click', (e) => { if (e.target === el.pipelineModalBackdrop) closePipelineModal(); });
  el.pipelineTransferForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const item = await STORE.addTransfer({
        flow: el.pfFlow.value,
        title: el.pfTitle.value.trim(),
        code: el.pfCode.value.trim(),
        qty: el.pfQty.value.trim(),
        amount: Number(el.pfAmount.value) || 0
      });
      closePipelineModal();
      if (item) showToast(`Terkirim ke antrean modul tujuan (${STORE.PIPELINE_FLOWS[item.flow].label})!`);
    } catch (err) {
      showToast('Gagal mengirim data: ' + (err && err.message));
    }
  });

  el.btnPrintScreen.addEventListener('click', () => {
    if (el.moduleFrame.contentWindow) {
      el.moduleFrame.contentWindow.postMessage({ source: 'SIMAS_SHELL', type: 'PRINT_SCREEN' }, '*');
    }
  });

  el.moduleFrame.addEventListener('load', () => {
    el.iframeLoader.classList.remove('visible');
    pushStateToIframe();
  });

  window.addEventListener('message', async (event) => {
    const data = event && event.data;
    if (!data || data.source !== 'SIMAS_MODULE_BRIDGE') return;
    if (data.type === 'NAVIGATE_SCREEN' && data.moduleId) openModule(data.moduleId, data.screenId);
    else if (data.type === 'NAVIGATE_HOME') openHome();
    else if (data.type === 'OPEN_GLOBAL_SETTINGS' || data.type === 'OPEN_SETTINGS_PROPOSAL') openSettings(data.tab || 'school');
    else if (data.type === 'SAVE_GLOBAL_SECTION' && data.section && data.patch) {
      try {
        await STORE.updateSection(data.section, data.patch);
        showToast(
          data.section === 'sppd'
            ? 'Data SPPD tersinkronisasi ke Google Sheets!'
            : 'Pengaturan tersinkronisasi ke Pengaturan Terpusat & Google Sheets!'
        );
      } catch (err) {
        if (data.section !== 'sppd') {
          showToast('Tersimpan lokal (' + ((err && err.message) || 'akses baca saja') + ')');
        }
      }
    } else if (data.type === 'SEND_PIPELINE_ITEM' && data.flow) {
      try {
        const created = await STORE.addTransfer({
          flow: data.flow,
          title: data.title,
          code: data.code,
          qty: data.qty,
          amount: Number(data.amount) || 0
        });
        if (created) showToast(`Terkirim ke antrean BKU e-RKAS (${STORE.formatRupiah(created.amount)})!`);
      } catch (err) {
        showToast('Gagal kirim ke antrean BKU: ' + (err && err.message));
      }
    } else if (data.type === 'REQUEST_CLOUD_USERS') {
      if (API.isCloudMode() && STORE.getActiveRole().canManageUsers) {
        try {
          const res = await API.call('users.list', data.fresh ? { _fresh: true } : {});
          if (res && res.ok && Array.isArray(res.data)) {
            ui.cloudUsers = res.data;
            ui.securityLoadedOnce = true;
          }
        } catch { /* ignore */ }
      }
      pushStateToIframe();
    } else if (data.type === 'SCREEN_READY') {
      el.iframeLoader.classList.remove('visible');
      pushStateToIframe();
    } else if (data.type === 'PRESENSI_TAB_CHANGED' && data.tab && ui.moduleId === 'presensi-kegiatan') {
      ui.screenId = data.tab;
      renderSubbar();
      history.replaceState(null, '', `#presensi-kegiatan/${data.tab}`);
    }
  });

  el.searchBackdrop.addEventListener('click', (e) => { if (e.target === el.searchBackdrop) closeSearch(); });
  el.searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));
  el.searchResults.addEventListener('click', (e) => {
    const item = e.target.closest('[data-search-mod]');
    if (!item) return;
    closeSearch();
    openModule(item.getAttribute('data-search-mod'), item.getAttribute('data-search-scr'));
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (el.searchBackdrop.classList.contains('hidden')) openSearch();
      else closeSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      closePipelineModal();
      closeCloudModal();
    }
  });

  STORE.subscribe(() => {
    renderTopbar();
    renderSubbar();
    if (ui.view === 'home') renderHome();
    if (ui.view === 'settings') renderSettings();
    if (ui.view === 'module') pushStateToIframe();
  });

  function routeFromHash() {
    const raw = (location.hash || '').replace(/^#/, '').trim();
    if (!raw || raw === 'beranda') return openHome(false);
    if (raw.startsWith('pengaturan') || raw === 'usulan-pengaturan') {
      return openSettings(raw.split('/')[1] || 'school', false);
    }
    const [modId, scrId] = raw.split('/');
    if (getModule(modId)) return openModule(modId, scrId || null, false);
    openHome(false);
  }

  window.addEventListener('hashchange', routeFromHash);
  bootstrapApp();
})();
