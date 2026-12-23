/**
 * Presensi Kegiatan Online — Klien REST API SIMAS Terpadu (gas-scale-turbo2)
 * - POST text/plain;charset=utf-8 (bebas CORS preflight)
 * - Login + Boot 1 panggilan jaringan lewat _sesudah
 * - Mendukung SSO token otomatis saat dijalankan di dalam iframe SIMAS Terpadu
 * - Fallback mode lokal (offline/preview) tanpa merusak data cloud
 */
(function () {
  const TOKEN_KEY = 'simas_presensi_token_v1';
  const USER_KEY = 'simas_presensi_user_v1';
  const BOOT_KEY = 'simas_presensi_boot_v1';
  const URL_OVERRIDE_KEY = 'simas_presensi_url_override_v1';

  const READ_ACTIONS = {
    'presensi.boot': 1,
    'app.boot': 1,
    'users.list': 1
  };

  function ApiError(code, message, fields) {
    this.name = 'ApiError';
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan pada server.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  let ssoTokenFromParent = '';
  let ssoUrlFromParent = '';
  let forceOfflineMode = false;

  function getStoreItem(storage, key) {
    try { return storage.getItem(key) || ''; } catch { return ''; }
  }
  function setStoreItem(storage, key, val) {
    try {
      if (val === '' || val == null) storage.removeItem(key);
      else storage.setItem(key, String(val));
    } catch { /* ignore */ }
  }

  function resolveUrl() {
    if (forceOfflineMode) return '';
    if (ssoUrlFromParent) return ssoUrlFromParent;
    const override = getStoreItem(localStorage, URL_OVERRIDE_KEY).trim();
    if (override) return override;
    const cfg = (window.PRESENSI_CONFIG && window.PRESENSI_CONFIG.GAS_API_URL) || '';
    return cfg.trim();
  }

  const API = {
    lastMs: 0,
    serverVersion: '',
    onAuthExpired: null,

    setParentBridge(token, gasUrl, isCloud) {
      if (token) ssoTokenFromParent = String(token);
      if (gasUrl) ssoUrlFromParent = String(gasUrl).trim();
      if (isCloud === false) forceOfflineMode = true;
      else if (isCloud === true) forceOfflineMode = false;
    },

    setForceOffline(flag) {
      forceOfflineMode = !!flag;
    },

    isForceOffline() {
      return forceOfflineMode;
    },

    getUrl() {
      return resolveUrl();
    },

    setCustomUrl(url) {
      forceOfflineMode = false;
      setStoreItem(localStorage, URL_OVERRIDE_KEY, String(url || '').trim());
    },

    isOnlineConfigured() {
      const u = resolveUrl();
      return /^https?:\/\/.+/.test(u);
    },

    getToken() {
      if (ssoTokenFromParent) return ssoTokenFromParent;
      // Standalone Android/Windows: simpan di sessionStorage + fallback localStorage agar pelatih HP tidak selalu login ulang
      return getStoreItem(sessionStorage, TOKEN_KEY) || getStoreItem(localStorage, TOKEN_KEY);
    },

    getUser() {
      try {
        const raw = getStoreItem(sessionStorage, USER_KEY) || getStoreItem(localStorage, USER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    getCachedBoot() {
      try {
        const raw = getStoreItem(sessionStorage, BOOT_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    saveSession(token, user, boot, rememberDevice) {
      if (token) {
        setStoreItem(sessionStorage, TOKEN_KEY, token);
        if (rememberDevice !== false) setStoreItem(localStorage, TOKEN_KEY, token);
      }
      if (user) {
        const str = JSON.stringify(user);
        setStoreItem(sessionStorage, USER_KEY, str);
        if (rememberDevice !== false) setStoreItem(localStorage, USER_KEY, str);
      }
      if (boot) {
        setStoreItem(sessionStorage, BOOT_KEY, JSON.stringify(boot));
      }
    },

    clearSession() {
      ssoTokenFromParent = '';
      setStoreItem(sessionStorage, TOKEN_KEY, '');
      setStoreItem(sessionStorage, USER_KEY, '');
      setStoreItem(sessionStorage, BOOT_KEY, '');
      setStoreItem(localStorage, TOKEN_KEY, '');
      setStoreItem(localStorage, USER_KEY, '');
    },

    hangatkan() {
      const url = resolveUrl();
      if (!url) return;
      try {
        const k = 'simas_presensi_warm_ts';
        const last = Number(sessionStorage.getItem(k) || 0);
        if (Date.now() - last < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
        fetch(url + (url.includes('?') ? '&' : '?') + 'w=presensi', { mode: 'no-cors' }).catch(() => {});
      } catch { /* ignore */ }
    },

    async ping(customUrl) {
      const url = String(customUrl || resolveUrl()).trim();
      if (!url) throw new ApiError('NO_URL', 'URL Web App GAS belum diisi.');
      const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'ping=1', { redirect: 'follow' });
      if (!res.ok) throw new ApiError('HTTP', 'HTTP ' + res.status);
      const txt = await res.text();
      try {
        return JSON.parse(txt);
      } catch {
        throw new ApiError('INVALID_JSON', 'Respons bukan JSON. Pastikan izin Deploy adalah "Siapa saja" (Anyone).');
      }
    },

    async call(action, payload, opts) {
      opts = opts || {};
      const url = resolveUrl();
      if (!url) throw new ApiError('OFFLINE_MODE', 'Mode Lokal aktif (belum terhubung server GAS).');

      const req = {
        action: action,
        token: this.getToken(),
        payload: Object.assign({}, payload || {})
      };
      if (opts.sesudah) req.payload._sesudah = opts.sesudah;

      const res = await this._send(url, req, opts, 0);
      if (res.tokenBaru) {
        setStoreItem(sessionStorage, TOKEN_KEY, res.tokenBaru);
        if (getStoreItem(localStorage, TOKEN_KEY)) setStoreItem(localStorage, TOKEN_KEY, res.tokenBaru);
      }
      if (res.ms != null) this.lastMs = res.ms;
      if (res.v) this.serverVersion = res.v;

      if (!res.ok) {
        const er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') {
          this.clearSession();
          if (typeof this.onAuthExpired === 'function') this.onAuthExpired(er.message);
        }
        throw new ApiError(er.code, er.message, er.fields);
      }
      return opts.full ? res : res.data;
    },

    async _send(url, req, opts, attempt) {
      const canRetry = !!READ_ACTIONS[req.action] || req.action === 'batch';
      const ctrl = window.AbortController ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, opts.timeoutMs || 45000);

      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(req),
          redirect: 'follow',
          signal: ctrl ? ctrl.signal : undefined
        });
        clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const text = await r.text();
        let json;
        try {
          json = JSON.parse(text);
        } catch {
          throw new ApiError('INVALID_JSON', 'Respons server bukan JSON. Cek URL /exec dan status Deploy GAS.');
        }
        if (!json.ok && json.error && json.error.code === 'SERVER_BUSY' && attempt < 2) {
          await wait(700 * (attempt + 1));
          return this._send(url, req, opts, attempt + 1);
        }
        return json;
      } catch (err) {
        clearTimeout(timer);
        if (err instanceof ApiError) throw err;
        if (canRetry && attempt < 2) {
          await wait(600 * (attempt + 1));
          return this._send(url, req, opts, attempt + 1);
        }
        throw new ApiError(
          'NETWORK',
          err && err.name === 'AbortError'
            ? 'Server terlalu lama merespons (timeout). Silakan coba lagi.'
            : 'Tidak dapat terhubung ke server SIMAS Terpadu. Periksa koneksi internet Anda.'
        );
      }
    },

    async login(username, password, rememberDevice) {
      this.clearSession();
      const res = await this.call(
        'auth.login',
        { username: username, password: password },
        { full: true, sesudah: [['presensi.boot', {}]] }
      );
      const token = res.data.token;
      const me = res.data.me;
      const bootRes = res.sesudah && res.sesudah[0];
      let bootData = bootRes && bootRes.ok ? bootRes.data : null;
      this.saveSession(token, me, bootData, rememberDevice);
      if (!bootData) {
        bootData = await this.call('presensi.boot', {});
        this.saveSession(token, me, bootData, rememberDevice);
      }
      return bootData;
    },

    async logout() {
      try {
        if (this.isOnlineConfigured() && this.getToken()) {
          await this.call('auth.logout', {});
        }
      } catch { /* ignore */ } finally {
        this.clearSession();
      }
    }
  };

  window.PRESENSI_API = API;
})();
