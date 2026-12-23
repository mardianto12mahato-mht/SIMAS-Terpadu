/**
 * Presensi Kegiatan Online — Editor Paraf Digital Pelatih
 * Mendukung:
 * 1. Gambar langsung di kanvas (mouse, jari HP Android, stylus — Pointer Events + High-DPI)
 * 2. Undo & Bersihkan
 * 3. Ekspor auto-trim (memangkas ruang kosong transparan) ke PNG Data URL ringan (< 15 KB)
 * 4. Unggah foto/scan paraf dari galeri dengan pembersih latar belakang putih otomatis
 */
(function () {
  function createParafPad(canvas, opts) {
    opts = opts || {};
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let inkColor = opts.color || '#0f172a';
    let lineWidth = opts.lineWidth || 2.8;
    let drawing = false;
    let strokes = [];
    let currentStroke = null;
    let importedImage = null;

    function setupCanvasSize() {
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(260, Math.round(rect.width || 380));
      const cssH = Math.max(120, Math.round(rect.height || 150));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        redraw();
      }
    }

    function getPos(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top
      };
    }

    function redraw() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);

      if (importedImage) {
        const scale = Math.min((w - 16) / importedImage.width, (h - 16) / importedImage.height, 1);
        const iw = importedImage.width * scale;
        const ih = importedImage.height * scale;
        ctx.drawImage(importedImage, (w - iw) / 2, (h - ih) / 2, iw, ih);
      }

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      strokes.forEach((st) => {
        if (!st.points.length) return;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.width;
        ctx.beginPath();
        if (st.points.length === 1) {
          ctx.arc(st.points[0].x, st.points[0].y, st.width / 2, 0, Math.PI * 2);
          ctx.fillStyle = st.color;
          ctx.fill();
        } else {
          ctx.moveTo(st.points[0].x, st.points[0].y);
          for (let i = 1; i < st.points.length; i++) {
            const prev = st.points[i - 1];
            const cur = st.points[i];
            const midX = (prev.x + cur.x) / 2;
            const midY = (prev.y + cur.y) / 2;
            ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
          }
          const last = st.points[st.points.length - 1];
          ctx.lineTo(last.x, last.y);
          ctx.stroke();
        }
      });

      if (typeof opts.onChange === 'function') opts.onChange(!isEmpty());
    }

    function isEmpty() {
      return !importedImage && strokes.length === 0;
    }

    function onPointerDown(e) {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      setupCanvasSize();
      drawing = true;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch { /* noop */ }
      }
      const pt = getPos(e);
      currentStroke = { color: inkColor, width: lineWidth, points: [pt] };
      strokes.push(currentStroke);
      redraw();
    }

    function onPointerMove(e) {
      if (!drawing || !currentStroke) return;
      e.preventDefault();
      const pt = getPos(e);
      const prev = currentStroke.points[currentStroke.points.length - 1];
      if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 1.5) {
        currentStroke.points.push(pt);
        redraw();
      }
    }

    function onPointerUp(e) {
      if (!drawing) return;
      drawing = false;
      currentStroke = null;
      if (canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(e.pointerId); } catch { /* noop */ }
      }
    }

    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    setTimeout(setupCanvasSize, 20);

    return {
      resize: setupCanvasSize,
      setColor(c) { inkColor = c || '#0f172a'; },
      setWidth(w) { lineWidth = Number(w) || 2.8; },
      clear() {
        strokes = [];
        importedImage = null;
        setupCanvasSize();
        redraw();
      },
      undo() {
        if (strokes.length) {
          strokes.pop();
        } else if (importedImage) {
          importedImage = null;
        }
        redraw();
      },
      isEmpty,
      loadDataUrl(dataUrl) {
        return new Promise((resolve) => {
          strokes = [];
          importedImage = null;
          if (!dataUrl) {
            setupCanvasSize();
            redraw();
            return resolve(false);
          }
          const img = new Image();
          img.onload = () => {
            importedImage = img;
            setupCanvasSize();
            redraw();
            resolve(true);
          };
          img.onerror = () => {
            setupCanvasSize();
            redraw();
            resolve(false);
          };
          img.src = dataUrl;
        });
      },
      toTrimmedDataUrl(maxW, maxH) {
        if (isEmpty()) return '';
        const w = canvas.width;
        const h = canvas.height;
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        let minX = w, minY = h, maxX = 0, maxY = 0, found = false;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const alpha = d[(y * w + x) * 4 + 3];
            if (alpha > 15) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              found = true;
            }
          }
        }
        if (!found) return '';

        const pad = 10;
        minX = Math.max(0, minX - pad);
        minY = Math.max(0, minY - pad);
        maxX = Math.min(w - 1, maxX + pad);
        maxY = Math.min(h - 1, maxY + pad);

        const cropW = Math.max(1, maxX - minX + 1);
        const cropH = Math.max(1, maxY - minY + 1);
        const capW = maxW || 280;
        const capH = maxH || 120;
        const scale = Math.min(1, capW / cropW, capH / cropH);
        const outW = Math.max(1, Math.round(cropW * scale));
        const outH = Math.max(1, Math.round(cropH * scale));

        const out = document.createElement('canvas');
        out.width = outW;
        out.height = outH;
        const octx = out.getContext('2d');
        octx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, outW, outH);
        return out.toDataURL('image/png');
      }
    };
  }

  /**
   * Mengonversi file foto/scan paraf dari galeri menjadi stempel paraf transparan ringan
   */
  function processParafUpload(file, removeWhiteBg) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('File paraf tidak ditemukan.'));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file paraf.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar paraf tidak didukung.'));
        img.onload = () => {
          const capW = 320;
          const capH = 140;
          const scale = Math.min(1, capW / img.width, capH / img.height);
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const cx = c.getContext('2d', { willReadFrequently: true });
          cx.drawImage(img, 0, 0, w, h);

          if (removeWhiteBg !== false) {
            const imgData = cx.getImageData(0, 0, w, h);
            const data = imgData.data;
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              if (a > 0 && lum > 218) {
                data[i + 3] = 0;
              } else if (a > 0 && lum > 175) {
                data[i + 3] = Math.round(((218 - lum) / 43) * a);
              }
            }
            cx.putImageData(imgData, 0, 0);
          }

          resolve(c.toDataURL('image/png'));
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  window.PARAF_PAD = {
    create: createParafPad,
    processUpload: processParafUpload
  };
})();
