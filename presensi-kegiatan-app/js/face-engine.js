/**
 * Presensi Kegiatan Online — Mesin Scan Wajah AI (Face Recognition 128-D + Kamera + Kompresi Foto)
 * - Menggunakan @vladmandic/face-api (TinyFaceDetector + FaceLandmark68TinyNet + FaceRecognitionNet)
 * - Berjalan 100% di perangkat (Android WebView, Browser HP, Windows Desktop) tanpa biaya API berbayar
 * - Dilengkapi fallback foto verifikasi kamera jika offline / model belum termuat / wajah belum terdaftar
 */
(function () {
  let loadPromise = null;
  let modelsLoaded = false;
  let loadingStatus = 'idle'; // 'idle' | 'loading' | 'ready' | 'fallback'
  let lastLoadError = '';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (window.faceapi) return resolve(window.faceapi);
      const existing = document.querySelector(`script[data-faceapi-src="${src}"]`);
      if (existing) {
        existing.addEventListener('load', () => resolve(window.faceapi));
        existing.addEventListener('error', reject);
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.dataset.faceapiSrc = src;
      s.onload = () => {
        if (window.faceapi) resolve(window.faceapi);
        else reject(new Error('Library face-api tidak menginisialisasi window.faceapi.'));
      };
      s.onerror = () => reject(new Error('Gagal mengunduh script: ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureReady(onProgress) {
    if (modelsLoaded && window.faceapi) {
      loadingStatus = 'ready';
      return true;
    }
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
      loadingStatus = 'loading';
      lastLoadError = '';
      const cfg = window.PRESENSI_CONFIG || {};
      const scriptUrls = Array.isArray(cfg.FACE_API_CDN) && cfg.FACE_API_CDN.length
        ? cfg.FACE_API_CDN
        : ['https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js'];
      const modelUrls = Array.isArray(cfg.FACE_MODEL_URLS) && cfg.FACE_MODEL_URLS.length
        ? cfg.FACE_MODEL_URLS
        : ['https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model/'];

      if (typeof onProgress === 'function') onProgress('Memuat pustaka Face Recognition AI...');
      let libOk = false;
      for (let i = 0; i < scriptUrls.length; i++) {
        try {
          await loadScript(scriptUrls[i]);
          libOk = !!window.faceapi;
          if (libOk) break;
        } catch (err) {
          lastLoadError = err && err.message ? err.message : String(err);
        }
      }
      if (!libOk) {
        loadingStatus = 'fallback';
        loadPromise = null;
        return false;
      }

      if (typeof onProgress === 'function') onProgress('Memuat model AI deteksi & pengenalan wajah (±6 MB, sekali unduh)...');
      let netOk = false;
      for (let m = 0; m < modelUrls.length; m++) {
        try {
          const base = modelUrls[m];
          await Promise.all([
            window.faceapi.nets.tinyFaceDetector.loadFromUri(base),
            window.faceapi.nets.faceLandmark68TinyNet.loadFromUri(base),
            window.faceapi.nets.faceRecognitionNet.loadFromUri(base)
          ]);
          netOk = true;
          break;
        } catch (err) {
          lastLoadError = err && err.message ? err.message : String(err);
        }
      }

      if (!netOk) {
        loadingStatus = 'fallback';
        loadPromise = null;
        return false;
      }

      modelsLoaded = true;
      loadingStatus = 'ready';
      if (typeof onProgress === 'function') onProgress('Model AI Scan Wajah siap digunakan!');
      return true;
    })();

    return loadPromise;
  }

  function getDetectorOptions(inputSize) {
    return new window.faceapi.TinyFaceDetectorOptions({
      inputSize: inputSize || 320,
      scoreThreshold: 0.45
    });
  }

  function euclideanDistance(a, b) {
    if (!a || !b || a.length !== b.length) return 999;
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  function distanceToConfidencePct(dist) {
    // Jarak tipikal wajah sama: 0.22 - 0.48; wajah berbeda: > 0.58
    const pct = Math.round(Math.max(0, Math.min(99, (1 - dist / 0.85) * 100)));
    return pct;
  }

  function parseDescriptor(jsonOrArr) {
    if (!jsonOrArr) return null;
    try {
      const arr = typeof jsonOrArr === 'string' ? JSON.parse(jsonOrArr) : jsonOrArr;
      if (Array.isArray(arr) && arr.length === 128) return arr;
    } catch { /* ignore */ }
    return null;
  }

  /**
   * Ekstrak 128-D face descriptor dari elemen gambar / video / kanvas (untuk pendaftaran Master Peserta)
   */
  async function extractSingleFace(mediaEl) {
    const ready = await ensureReady();
    if (!ready) {
      return { ok: false, reason: 'AI_OFFLINE', message: 'Model AI belum termuat (cek internet). Foto tetap bisa disimpan untuk verifikasi kamera.' };
    }
    try {
      const det = await window.faceapi
        .detectSingleFace(mediaEl, getDetectorOptions(416))
        .withFaceLandmarks(true)
        .withFaceDescriptor();

      if (!det || !det.descriptor) {
        return { ok: false, reason: 'NO_FACE', message: 'Wajah tidak terdeteksi jelas. Pastikan wajah menghadap kamera dengan cahaya cukup.' };
      }

      const compact = Array.from(det.descriptor).map((v) => Math.round(v * 10000) / 10000);
      const box = det.detection.box;
      const cropped = cropFaceSquare(mediaEl, box, 220, 26000);

      return {
        ok: true,
        descriptor: compact,
        score: Math.round((det.detection.score || 0) * 100),
        box: { x: box.x, y: box.y, width: box.width, height: box.height },
        croppedFaceDataUrl: cropped
      };
    } catch (err) {
      return { ok: false, reason: 'ERROR', message: (err && err.message) || 'Gagal menganalisis wajah.' };
    }
  }

  /**
   * Deteksi semua wajah di frame video & cocokkan ke daftar peserta terdaftar
   */
  async function detectAndMatchFrame(videoEl, enrolledList, threshold) {
    const th = Number(threshold) || 0.50;
    if (!modelsLoaded || !window.faceapi || !videoEl || videoEl.readyState < 2) {
      return [];
    }
    try {
      const detections = await window.faceapi
        .detectAllFaces(videoEl, getDetectorOptions(320))
        .withFaceLandmarks(true)
        .withFaceDescriptors();

      if (!detections || !detections.length) return [];

      return detections.map((det) => {
        const desc = det.descriptor;
        let bestPeserta = null;
        let bestDist = 999;

        for (let i = 0; i < enrolledList.length; i++) {
          const item = enrolledList[i];
          if (!item._desc) continue;
          const d = euclideanDistance(desc, item._desc);
          if (d < bestDist) {
            bestDist = d;
            bestPeserta = item;
          }
        }

        const matched = !!(bestPeserta && bestDist <= th);
        return {
          box: det.detection.box,
          score: det.detection.score,
          matched: matched,
          peserta: matched ? bestPeserta : null,
          distance: bestDist,
          confidencePct: matched ? distanceToConfidencePct(bestDist) : 0
        };
      });
    } catch {
      return [];
    }
  }

  function cropFaceSquare(mediaEl, box, size, maxChars) {
    const srcW = mediaEl.videoWidth || mediaEl.naturalWidth || mediaEl.width || 320;
    const srcH = mediaEl.videoHeight || mediaEl.naturalHeight || mediaEl.height || 320;
    const pad = Math.max(box.width, box.height) * 0.35;
    const side = Math.min(Math.max(srcW, srcH), Math.max(box.width, box.height) + pad * 2);
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const sx = Math.max(0, Math.min(srcW - side, cx - side / 2));
    const sy = Math.max(0, Math.min(srcH - side, cy - side / 2));
    const sw = Math.min(side, srcW - sx);
    const sh = Math.min(side, srcH - sy);

    const c = document.createElement('canvas');
    c.width = size || 220;
    c.height = size || 220;
    const ctx = c.getContext('2d');
    ctx.drawImage(mediaEl, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return encodeUnderLimit(c, maxChars || 26000);
  }

  function encodeUnderLimit(canvas, maxChars) {
    const cap = maxChars || 34000;
    const qualities = [0.84, 0.74, 0.64, 0.54, 0.44];
    for (let i = 0; i < qualities.length; i++) {
      const jpg = canvas.toDataURL('image/jpeg', qualities[i]);
      if (jpg.length <= cap) return jpg;
    }
    return canvas.toDataURL('image/jpeg', 0.36);
  }

  /**
   * Tangkap foto bukti scan wajah / dokumentasi dari video dengan stempel waktu opsional
   */
  function captureVideoSnapshot(videoEl, opts) {
    opts = opts || {};
    const srcW = videoEl.videoWidth || 640;
    const srcH = videoEl.videoHeight || 480;
    const maxDim = opts.maxDim || 360;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    if (opts.mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(videoEl, 0, 0, w, h);
    if (opts.mirror) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    if (opts.stampLines && opts.stampLines.length) {
      const barH = Math.max(36, opts.stampLines.length * 16 + 12);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(0, h - barH, w, barH);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 11px "Inter", system-ui, sans-serif';
      opts.stampLines.forEach((line, idx) => {
        ctx.fillText(String(line || '').slice(0, 58), 10, h - barH + 16 + idx * 15);
      });
    }

    return encodeUnderLimit(c, opts.maxChars || 26000);
  }

  /**
   * Kompres file foto dari galeri / kamera HP untuk foto wajah atau dokumentasi kegiatan
   */
  function compressFilePhoto(file, opts) {
    opts = opts || {};
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('File foto tidak ditemukan.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format foto tidak valid.'));
        img.onload = () => {
          const maxDim = opts.maxDim || 640;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          if (opts.stampLines && opts.stampLines.length) {
            const barH = Math.max(40, opts.stampLines.length * 18 + 14);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.fillRect(0, h - barH, w, barH);
            ctx.fillStyle = '#ffffff';
            ctx.font = '600 13px "Inter", system-ui, sans-serif';
            opts.stampLines.forEach((line, idx) => {
              ctx.fillText(String(line || '').slice(0, 68), 12, h - barH + 19 + idx * 17);
            });
          }

          const inlineUrl = encodeUnderLimit(c, opts.maxChars || 36000);
          resolve({ img, inlineUrl, hdUrl: opts.keepHd ? c.toDataURL('image/jpeg', 0.86) : inlineUrl });
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  async function startCamera(videoEl, facingMode) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Browser/perangkat tidak mendukung akses kamera (pastikan dibuka via HTTPS, localhost, atau APK Android).');
    }
    const mode = facingMode || 'environment';
    const attempts = [
      { video: { facingMode: { ideal: mode }, width: { ideal: 640 }, height: { ideal: 480 } }, audio: false },
      { video: { facingMode: mode }, audio: false },
      { video: true, audio: false }
    ];
    let stream = null;
    let lastErr = null;
    for (let i = 0; i < attempts.length; i++) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(attempts[i]);
        if (stream) break;
      } catch (err) {
        lastErr = err;
      }
    }
    if (!stream) {
      const msg = lastErr && lastErr.name === 'NotAllowedError'
        ? 'Izin kamera ditolak. Berikan izin Kamera di browser/Android lalu coba lagi.'
        : (lastErr && lastErr.message) || 'Kamera tidak ditemukan pada perangkat ini.';
      throw new Error(msg);
    }
    videoEl.srcObject = stream;
    videoEl.setAttribute('playsinline', 'true');
    videoEl.muted = true;
    await videoEl.play();
    return stream;
  }

  function stopCamera(stream, videoEl) {
    if (stream && typeof stream.getTracks === 'function') {
      stream.getTracks().forEach((t) => {
        try { t.stop(); } catch { /* noop */ }
      });
    }
    if (videoEl) {
      try {
        videoEl.pause();
        videoEl.srcObject = null;
      } catch { /* noop */ }
    }
  }

  function playSuccessChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const notes = [880, 1174.66];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.001, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.2);
      });
      setTimeout(() => { try { ctx.close(); } catch { /* noop */ } }, 450);
    } catch { /* ignore */ }
  }

  function vibrateSuccess() {
    try {
      if (navigator.vibrate) navigator.vibrate([70, 40, 90]);
    } catch { /* ignore */ }
  }

  window.FACE_ENGINE = {
    ensureReady,
    getStatus: () => ({ status: loadingStatus, ready: modelsLoaded, error: lastLoadError }),
    parseDescriptor,
    extractSingleFace,
    detectAndMatchFrame,
    captureVideoSnapshot,
    compressFilePhoto,
    startCamera,
    stopCamera,
    playSuccessChime,
    vibrateSuccess
  };
})();
