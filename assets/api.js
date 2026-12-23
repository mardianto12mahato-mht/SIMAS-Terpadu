/**
 * SIMAS Terpadu — Klien API REST GAS (Anti-CORS Preflight + Sliding Token + SWR Session Cache)
 * Mengikuti pola gas-pro-api & gas-scale-turbo2:
 * - POST wajib Content-Type: text/plain;charset=utf-8 (tanpa preflight OPTIONS)
 * - Token sesi & boot disimpan di sessionStorage (hilang otomatis saat tab ditutup)
 * - Login + Boot dalam 1 panggilan jaringan menggunakan _sesudah
 */
(function () {
  const SESSION_TOKEN_KEY = 'simas_hmac_token_v2';
  const SESSION_USER_KEY = 'simas_session_user_v2';
  const SESSION_BOOT_KEY = 'simas_session_boot_v2';
  const SESSION_URL_OVERRIDE = 'simas_gas_url_override_v2';

  const READ_ACTIONS = {
    'app.boot': 1,
    'users.list': 1,
    'secrets.status': 1,
    'audit.list': 1,
    'presensi.boot': 1
  };

  function ApiError(code, message, fields) {
    this.name = 'ApiError';
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan server.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function getConfiguredUrl() {
    const cfgUrl = (window.SIMAS_CONFIG && window.SIMAS_CONFIG.GAS_API_URL) || '';
    if (cfgUrl && cfgUrl.trim()) return cfgUrl.trim();
    try {
      return (sessionStorage.getItem(SESSION_URL_OVERRIDE) || '').trim();
    } catch {
      return '';
    }
  }

  function getSession(key) {
    try {
      return sessionStorage.getItem(key) || '';
    } catch {
      return '';
    }
  }

  function setSession(key, val) {
    try {
      if (val === '' || val == null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, String(val));
    } catch {
      // ignore storage errors
    }
  }

  const API = {
    lastMs: 0,
    serverVersion: '',
    onAuthExpired: null,

    getUrl() {
      return getConfiguredUrl();
    },

    isCloudMode() {
      const u = getConfiguredUrl();
      return /^https?:\/\/.+/.test(u);
    },

    setTemporaryUrl(url) {
      setSession(SESSION_URL_OVERRIDE, (url || '').trim());
    },

    getToken() {
      return getSession(SESSION_TOKEN_KEY);
    },

    getSessionUser() {
      try {
        const raw = getSession(SESSION_USER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    getCachedBoot() {
      try {
        const raw = getSession(SESSION_BOOT_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    saveSession(token, user, bootState) {
      if (token) setSession(SESSION_TOKEN_KEY, token);
      if (user) setSession(SESSION_USER_KEY, JSON.stringify(user));
      if (bootState) setSession(SESSION_BOOT_KEY, JSON.stringify(bootState));
    },

    clearSession() {
      setSession(SESSION_TOKEN_KEY, '');
      setSession(SESSION_USER_KEY, '');
      setSession(SESSION_BOOT_KEY, '');
    },

    hangatkan(scope) {
      const url = getConfiguredUrl();
      if (!url) return;
      try {
        const k = 'simas_warm_' + (scope || 'init');
        const last = Number(sessionStorage.getItem(k) || 0);
        if (Date.now() - last < 240000) return;
        sessionStorage.setItem(k, String(Date.now()));
        fetch(url + (url.includes('?') ? '&' : '?') + 'w=' + encodeURIComponent(scope || 'init'), { mode: 'no-cors' }).catch(() => {});
      } catch {
        // ignore
      }
    },

    async ping(customUrl) {
      const url = (customUrl || getConfiguredUrl()).trim();
      if (!url) throw new ApiError('NO_URL', 'URL Web App GAS belum diisi.');
      const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'ping=1', { redirect: 'follow' });
      if (!res.ok) throw new ApiError('HTTP', 'HTTP ' + res.status);
      const txt = await res.text();
      try {
        return JSON.parse(txt);
      } catch {
        throw new ApiError('INVALID_JSON', 'Respons bukan JSON. Pastikan akses Deploy Web App adalah "Siapa saja" (Anyone).');
      }
    },

    async call(action, payload, opts) {
      opts = opts || {};
      const url = getConfiguredUrl();
      if (!url) throw new ApiError('OFFLINE_MODE', 'URL server GAS belum dihubungkan.');

      const req = {
        action: action,
        token: this.getToken(),
        payload: Object.assign({}, payload || {})
      };
      if (opts.sesudah) req.payload._sesudah = opts.sesudah;

      const res = await this._send(url, req, opts, 0);
      if (res.tokenBaru) setSession(SESSION_TOKEN_KEY, res.tokenBaru);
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
      const canRetryNet = !!READ_ACTIONS[req.action] || req.action === 'batch';
      const ctrl = window.AbortController ? new AbortController() : null;
      const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, opts.timeoutMs || 45000);

      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // WAJIB text/plain agar bebas CORS preflight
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
          throw new ApiError('INVALID_JSON', 'Respons server bukan JSON. Cek URL /exec dan izin Deploy "Siapa saja".');
        }
        if (!json.ok && json.error && json.error.code === 'SERVER_BUSY' && attempt < 2) {
          await delay(700 * (attempt + 1));
          return this._send(url, req, opts, attempt + 1);
        }
        return json;
      } catch (err) {
        clearTimeout(timer);
        if (err instanceof ApiError) throw err;
        if (canRetryNet && attempt < 2) {
          await delay(600 * (attempt + 1));
          return this._send(url, req, opts, attempt + 1);
        }
        throw new ApiError(
          'NETWORK',
          err && err.name === 'AbortError'
            ? 'Server terlalu lama merespons (timeout). Silakan coba lagi.'
            : 'Tidak dapat terhubung ke server Google Apps Script.'
        );
      }
    },

    // Login + Boot dalam 1 panggilan jaringan (gas-scale-turbo2 §3.10)
    async login(username, password) {
      this.clearSession();
      const res = await this.call(
        'auth.login',
        { username: username, password: password },
        { full: true, sesudah: [['app.boot', {}]] }
      );
      const token = res.data.token;
      const me = res.data.me;
      const bootRes = res.sesudah && res.sesudah[0];
      let bootData = bootRes && bootRes.ok ? bootRes.data : null;
      this.saveSession(token, me, bootData);
      if (!bootData) {
        bootData = await this.call('app.boot', {});
        this.saveSession(token, me, bootData);
      }
      return bootData;
    },

    async logout() {
      try {
        if (this.isCloudMode() && this.getToken()) {
          await this.call('auth.logout', {});
        }
      } catch {
        // tetap bersihkan sesi lokal walau jaringan gagal
      } finally {
        this.clearSession();
      }
    }
  };

  window.SIMAS_API = API;
})();
