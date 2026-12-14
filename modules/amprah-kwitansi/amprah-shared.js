/**
 * SIMAS Terpadu — Helper Bersama Modul Amprah, Kwitansi & Ruang Dokumentasi
 * - Menyeragamkan penomoran Amprah & Kwitansi sesuai No. Bukti (BPU01) pembelanjaan e-RKAS:
 *   Format resmi: No. BPU01 / SDN.039-TU / XII / 2026
 * - Menyediakan penyimpanan & kompresi foto Dokumentasi per No. BPU / Uraian Kegiatan
 *   sehingga langsung tersinkron antara Amprah, Kwitansi, dan Ruang Dokumentasi.
 */
(function () {
  const AMPRAH_STORE_KEY = 'simas_amprah_custom_v1';
  const DOCS_STORE_KEY = 'simas_amprah_docs_v1';
  const DOC_TARGET_KEY = 'simas_amprah_doc_target_v1';

  const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  const DEFAULT_LOGO_SVG =
    "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Ccircle cx='40' cy='40' r='36' fill='%23003441' stroke='%23deab54' stroke-width='3'/%3E%3Cpath d='M22 48c6-4 12-4 18 0 6-4 12-4 18 0V28c-6-4-12-4-18 0-6-4-12-4-18 0v20z' fill='%23ffffff'/%3E%3Ccircle cx='40' cy='20' r='5' fill='%23deab54'/%3E%3Ctext x='40' y='63' text-anchor='middle' fill='%23ffffff' font-family='Arial' font-size='8' font-weight='700'%3ESEKOLAH%3C/text%3E%3C/svg%3E";

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRupiah(num) {
    return 'Rp ' + Math.max(0, Math.round(Number(num) || 0)).toLocaleString('id-ID');
  }

  function parseRupiah(val) {
    if (typeof val === 'number') return Math.max(0, Math.round(val));
    return Number(String(val || '').replace(/[^\d]/g, '')) || 0;
  }

  function terbilang(n) {
    const num = Math.floor(Math.abs(Number(n) || 0));
    if (num === 0) return 'Nol';
    const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    const rec = (x) => {
      if (x < 12) return satuan[x];
      if (x < 20) return rec(x - 10) + ' Belas';
      if (x < 100) return rec(Math.floor(x / 10)) + ' Puluh' + (x % 10 ? ' ' + rec(x % 10) : '');
      if (x < 200) return 'Seratus' + (x - 100 ? ' ' + rec(x - 100) : '');
      if (x < 1000) return rec(Math.floor(x / 100)) + ' Ratus' + (x % 100 ? ' ' + rec(x % 100) : '');
      if (x < 2000) return 'Seribu' + (x - 1000 ? ' ' + rec(x - 1000) : '');
      if (x < 1000000) return rec(Math.floor(x / 1000)) + ' Ribu' + (x % 1000 ? ' ' + rec(x % 1000) : '');
      if (x < 1000000000) return rec(Math.floor(x / 1000000)) + ' Juta' + (x % 1000000 ? ' ' + rec(x % 1000000) : '');
      return rec(Math.floor(x / 1000000000)) + ' Miliar' + (x % 1000000000 ? ' ' + rec(x % 1000000000) : '');
    };
    return rec(num).replace(/\s+/g, ' ').trim();
  }

  function formatSchoolCode(rawCode) {
    const code = String(rawCode || '').trim();
    if (!code || code.toUpperCase() === 'SDN039TU' || code.toUpperCase() === 'SDN.039-TU') {
      return 'SDN.039-TU';
    }
    return code.toUpperCase();
  }

  function monthToRoman(monthInput) {
    if (typeof monthInput === 'number') {
      return ROMAN_MONTHS[Math.max(0, Math.min(11, monthInput - 1))] || 'III';
    }
    const str = String(monthInput || '').trim();
    const upper = str.toUpperCase();
    if (ROMAN_MONTHS.includes(upper)) return upper;
    const firstWord = str.split(/\s+/)[0].toLowerCase();
    const idx = MONTHS_ID.findIndex((m) => m.toLowerCase() === firstWord);
    if (idx >= 0) return ROMAN_MONTHS[idx];
    const num = parseInt(str, 10);
    if (num >= 1 && num <= 12) return ROMAN_MONTHS[num - 1];
    return 'XII';
  }

  function normalizeBpuCode(raw) {
    const str = String(raw || '').toUpperCase().trim();
    const m = str.match(/BPU\s*-?\s*(\d+)/);
    if (m) return 'BPU' + String(parseInt(m[1], 10) || 1).padStart(2, '0');
    const n = str.match(/(\d+)/);
    if (n) return 'BPU' + String(parseInt(n[1], 10) || 1).padStart(2, '0');
    return 'BPU01';
  }

  function extractBpuCode(nomorStr) {
    const m = String(nomorStr || '').toUpperCase().match(/BPU\d+/);
    return m ? m[0] : '';
  }

  function formatBpuNumber(bpuCode, schoolCode, monthInput, year, withPrefix) {
    const bpu = normalizeBpuCode(bpuCode);
    const sc = formatSchoolCode(schoolCode);
    const rom = monthToRoman(monthInput);
    const yr = String(year || '2026').replace(/[^\d]/g, '').slice(0, 4) || '2026';
    const core = `${bpu} / ${sc} / ${rom} / ${yr}`;
    return withPrefix ? `No. ${core}` : core;
  }

  function normalizeFullNomor(rawNomor, schoolCode, bulanFallback, tahunFallback) {
    const txt = String(rawNomor || '').trim();
    const clean = txt.replace(/^No\.?\s*:?\s*/i, '').trim();
    const bpu = extractBpuCode(clean);
    if (bpu && clean.includes('/')) {
      const parts = clean.split('/').map((s) => s.trim()).filter(Boolean);
      const sc = parts[1] ? formatSchoolCode(parts[1]) : formatSchoolCode(schoolCode);
      const rom = parts[2] ? monthToRoman(parts[2]) : monthToRoman(bulanFallback || 'Maret');
      const yr = parts[3] || String(tahunFallback || '2026');
      return `No. ${bpu} / ${sc} / ${rom} / ${yr}`;
    }
    if (bpu) {
      return formatBpuNumber(bpu, schoolCode, bulanFallback || 'Maret', tahunFallback || '2026', true);
    }
    // Konversi nomor lama (AMP/2026/03/001) ke format BPU seragam
    const tail = clean.match(/(\d+)\s*$/);
    const num = tail ? parseInt(tail[1], 10) : 1;
    return formatBpuNumber('BPU' + String(num).padStart(2, '0'), schoolCode, bulanFallback || 'Maret', tahunFallback || '2026', true);
  }

  function getDocStorageKey(nomorOrBpu) {
    const bpu = extractBpuCode(nomorOrBpu);
    if (bpu) return bpu;
    return String(nomorOrBpu || 'BPU01').replace(/^No\.?\s*:?\s*/i, '').trim().toUpperCase();
  }

  // Referensi No. Bukti BPU dari pembelanjaan e-RKAS BKU (jika sudah ada catatan BKU)
  function getErkasBpuReferences() {
    const list = [];
    const seen = new Set();
    const pushItem = (bpu, uraian, bulan, nominal) => {
      const code = normalizeBpuCode(bpu);
      if (seen.has(code)) return;
      seen.add(code);
      list.push({ bpu: code, uraian: uraian || '', bulan: bulan || '', nominal: nominal || 0 });
    };
    try {
      const bkuSaved = JSON.parse(localStorage.getItem('simas_erkas_bku_rows_v1') || '[]');
      if (Array.isArray(bkuSaved)) {
        bkuSaved.forEach((r, idx) => {
          const code = extractBpuCode(r.noBukti || r.bukti || r.bpu) || ('BPU' + String(idx + 1).padStart(2, '0'));
          pushItem(code, r.uraian || r.kegiatan || '', r.bulan || '', parseRupiah(r.nominal || r.pengeluaran));
        });
      }
    } catch {}
    // Bawaan referensi BPU01..BPU12 selaras dengan contoh pembelanjaan BKU e-RKAS
    const defaults = [
      { bpu: 'BPU01', uraian: 'Honorarium Guru Ekstrakurikuler Pramuka & Seni', bulan: 'Maret 2026', nominal: 1850000 },
      { bpu: 'BPU02', uraian: 'Transport Pengawas Ujian Tengah Semester', bulan: 'Maret 2026', nominal: 900000 },
      { bpu: 'BPU03', uraian: 'Honorarium Tenaga Kebersihan & Penjaga Sekolah', bulan: 'Februari 2026', nominal: 450000 },
      { bpu: 'BPU04', uraian: 'Transport Rapat Koordinasi KKG & Awal Semester', bulan: 'Januari 2026', nominal: 1250000 },
      { bpu: 'BPU05', uraian: 'Honorarium Guru Honorer / Non-ASN Bulanan', bulan: 'Maret 2026', nominal: 1500000 },
      { bpu: 'BPU06', uraian: 'Belanja Alat Tulis Kantor (ATK) & Bahan Pembelajaran', bulan: 'Maret 2026', nominal: 1250000 }
    ];
    defaults.forEach((d) => pushItem(d.bpu, d.uraian, d.bulan, d.nominal));
    for (let i = 7; i <= 20; i++) {
      pushItem('BPU' + String(i).padStart(2, '0'), '', '', 0);
    }
    return list;
  }

  // Data bawaan Amprah & Kwitansi seragam (nomor BPU sama persis!)
  function getDefaultAmprahItems(schoolCode, tahun) {
    const sc = formatSchoolCode(schoolCode);
    const yr = String(tahun || '2026');
    return [
      {
        id: 'def-bpu01',
        bpu: 'BPU01',
        nomor: formatBpuNumber('BPU01', sc, 'Maret', yr, true),
        uraian: 'Honorarium Guru Ekstrakurikuler Pramuka & Seni',
        bulan: `Maret ${yr}`,
        nominal: 'Rp 1.850.000',
        nominalNum: 1850000,
        status: 'Kwitansi terbit',
        penerimaUtama: 'Siti Rahmawati, S.Pd.',
        jabatanPenerima: 'Koordinator Ekstrakurikuler',
        rows: [
          { nama: 'Siti Rahmawati, S.Pd.', gol: 'Penata Muda / IIIa', vol: 8, tarif: 75000, total: 600000, pph: 30000, diterima: 570000 },
          { nama: 'Budi Santoso, S.Pd.SD', gol: 'Penata / IIIc', vol: 8, tarif: 75000, total: 600000, pph: 30000, diterima: 570000 },
          { nama: 'Rina Marlina, S.Pd.SD', gol: 'Honorer', vol: 10, tarif: 71000, total: 710000, pph: 0, diterima: 710000 }
        ]
      },
      {
        id: 'def-bpu02',
        bpu: 'BPU02',
        nomor: formatBpuNumber('BPU02', sc, 'Maret', yr, true),
        uraian: 'Transport Pengawas Ujian Tengah Semester',
        bulan: `Maret ${yr}`,
        nominal: 'Rp 900.000',
        nominalNum: 900000,
        status: 'Kwitansi terbit',
        penerimaUtama: 'Budi Santoso, S.Pd.SD',
        jabatanPenerima: 'Ketua Panitia PTS',
        rows: [
          { nama: 'Siti Rahmawati, S.Pd.', gol: 'Penata Muda / IIIa', vol: 6, tarif: 50000, total: 300000, pph: 0, diterima: 300000 },
          { nama: 'Budi Santoso, S.Pd.SD', gol: 'Penata / IIIc', vol: 6, tarif: 50000, total: 300000, pph: 0, diterima: 300000 },
          { nama: 'Rina Marlina, S.Pd.SD', gol: 'Pengatur / IIc', vol: 6, tarif: 50000, total: 300000, pph: 0, diterima: 300000 }
        ]
      },
      {
        id: 'def-bpu03',
        bpu: 'BPU03',
        nomor: formatBpuNumber('BPU03', sc, 'Februari', yr, true),
        uraian: 'Honorarium Tenaga Kebersihan & Penjaga Sekolah',
        bulan: `Februari ${yr}`,
        nominal: 'Rp 450.000',
        nominalNum: 450000,
        status: 'Draft',
        penerimaUtama: 'Ahmad Fauzi',
        jabatanPenerima: 'Tenaga Kebersihan',
        rows: [
          { nama: 'Ahmad Fauzi', gol: 'Tenaga Kebersihan', vol: 1, tarif: 250000, total: 250000, pph: 0, diterima: 250000 },
          { nama: 'Hendra Wijaya', gol: 'Penjaga Sekolah', vol: 1, tarif: 200000, total: 200000, pph: 0, diterima: 200000 }
        ]
      },
      {
        id: 'def-bpu04',
        bpu: 'BPU04',
        nomor: formatBpuNumber('BPU04', sc, 'Januari', yr, true),
        uraian: 'Transport Rapat Koordinasi KKG & Awal Semester',
        bulan: `Januari ${yr}`,
        nominal: 'Rp 1.250.000',
        nominalNum: 1250000,
        status: 'Kwitansi terbit',
        penerimaUtama: 'Drs. H. Ahmad Fauzi, M.Pd.',
        jabatanPenerima: 'Kepala Sekolah',
        rows: [
          { nama: 'Drs. H. Ahmad Fauzi, M.Pd.', gol: 'Pembina / IVa', vol: 2, tarif: 150000, total: 300000, pph: 0, diterima: 300000 },
          { nama: 'Siti Rahmawati, S.Pd.', gol: 'Penata Muda / IIIa', vol: 3, tarif: 150000, total: 450000, pph: 0, diterima: 450000 },
          { nama: 'Budi Santoso, S.Pd.SD', gol: 'Penata / IIIc', vol: 4, tarif: 125000, total: 500000, pph: 0, diterima: 500000 }
        ]
      }
    ];
  }

  function loadCustomAmprahItems(schoolCode, tahun) {
    try {
      const arr = JSON.parse(localStorage.getItem(AMPRAH_STORE_KEY) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.map((it, idx) => {
        const bulan = it.bulan || `Maret ${tahun || '2026'}`;
        const nomor = normalizeFullNomor(it.nomor, schoolCode, bulan, tahun);
        const bpu = extractBpuCode(nomor) || ('BPU' + String(idx + 5).padStart(2, '0'));
        const nomNum = parseRupiah(it.nominal);
        const firstRow = Array.isArray(it.rows) && it.rows[0] ? it.rows[0] : null;
        return {
          id: it.id || ('usr-' + idx + '-' + bpu),
          bpu,
          nomor,
          uraian: it.uraian || 'Kegiatan Sekolah',
          bulan,
          nominal: formatRupiah(nomNum),
          nominalNum: nomNum,
          status: it.status === 'Draft' ? 'Draft' : 'Kwitansi terbit',
          penerimaUtama: it.penerimaUtama || (firstRow && firstRow.nama) || 'Bendahara / Penerima',
          jabatanPenerima: it.jabatanPenerima || (firstRow && firstRow.gol) || 'Penerima',
          rows: Array.isArray(it.rows) ? it.rows : []
        };
      });
    } catch {
      return [];
    }
  }

  function getAllAmprahItems(schoolCode, tahun) {
    const custom = loadCustomAmprahItems(schoolCode, tahun);
    const defs = getDefaultAmprahItems(schoolCode, tahun);
    const seen = new Set(custom.map((x) => x.bpu));
    return custom.concat(defs.filter((d) => !seen.has(d.bpu)));
  }

  // ===== PENYIMPANAN DOKUMENTASI FOTO PER NO. BPU / URAIAN KEGIATAN =====
  function loadAllDocsMap() {
    try {
      const obj = JSON.parse(localStorage.getItem(DOCS_STORE_KEY) || '{}');
      return obj && typeof obj === 'object' ? obj : {};
    } catch {
      return {};
    }
  }

  function saveAllDocsMap(map) {
    try {
      localStorage.setItem(DOCS_STORE_KEY, JSON.stringify(map || {}));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getDocsForNomor(nomorOrBpu) {
    const key = getDocStorageKey(nomorOrBpu);
    const map = loadAllDocsMap();
    const list = map[key];
    return Array.isArray(list) ? list : [];
  }

  function countDocsForNomor(nomorOrBpu) {
    return getDocsForNomor(nomorOrBpu).length;
  }

  function addDocToNomor(nomorOrBpu, docItem) {
    const key = getDocStorageKey(nomorOrBpu);
    const map = loadAllDocsMap();
    if (!Array.isArray(map[key])) map[key] = [];
    map[key].push(
      Object.assign(
        {
          id: 'doc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
          kategori: 'Foto Kegiatan / Pelaksanaan',
          caption: '',
          tanggal: new Date().toISOString().slice(0, 10),
          dataUrl: ''
        },
        docItem || {}
      )
    );
    return saveAllDocsMap(map);
  }

  function updateDocMeta(nomorOrBpu, docId, patch) {
    const key = getDocStorageKey(nomorOrBpu);
    const map = loadAllDocsMap();
    const arr = Array.isArray(map[key]) ? map[key] : [];
    const target = arr.find((d) => d.id === docId);
    if (!target) return false;
    Object.assign(target, patch || {});
    return saveAllDocsMap(map);
  }

  function removeDocFromNomor(nomorOrBpu, docId) {
    const key = getDocStorageKey(nomorOrBpu);
    const map = loadAllDocsMap();
    if (!Array.isArray(map[key])) return false;
    map[key] = map[key].filter((d) => d.id !== docId);
    return saveAllDocsMap(map);
  }

  function compressImageFile(file, maxDim) {
    const limit = maxDim || 960;
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
      reader.onload = (ev) => {
        const raw = String(ev.target.result || '');
        const img = new Image();
        img.onerror = () => resolve(raw);
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > limit || h > limit) {
            if (w >= h) {
              h = Math.round((h * limit) / w);
              w = limit;
            } else {
              w = Math.round((w * limit) / h);
              h = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.src = raw;
      };
      reader.readAsDataURL(file);
    });
  }

  function openDokumentasiScreen(nomor, uraian) {
    try {
      sessionStorage.setItem(
        DOC_TARGET_KEY,
        JSON.stringify({
          key: getDocStorageKey(nomor),
          nomor: String(nomor || ''),
          uraian: String(uraian || '')
        })
      );
    } catch {}
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          source: 'SIMAS_MODULE_BRIDGE',
          type: 'NAVIGATE_SCREEN',
          moduleId: 'amprah-kwitansi',
          screenId: 'dokumentasi'
        },
        '*'
      );
    } else {
      window.location.href = '../dokumentasi/code.html';
    }
  }

  function consumeDokumentasiTarget() {
    try {
      const raw = sessionStorage.getItem(DOC_TARGET_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(DOC_TARGET_KEY);
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  // Render Halaman Resmi Lampiran Dokumentasi Kegiatan (KOP Arial 14/14/16 Bold/9 + Grid Foto 2x2)
  function renderLampiranDokumentasiHtml(item, schoolInfo, docsOverride) {
    const docs = Array.isArray(docsOverride) ? docsOverride : getDocsForNomor(item.nomor || item.bpu);
    const s = schoolInfo || {};
    const kop1 = (s.kop1 || s.kopBaris1 || 'PEMERINTAH KABUPATEN ROKAN HULU').toUpperCase();
    const kop2 = (s.kop2 || s.kopBaris2 || 'DINAS PENDIDIKAN PEMUDA DAN OLAHRAGA').toUpperCase();
    const sekolah = (s.namaSekolah || 'SDN 039 TAMBUSAI UTARA').toUpperCase();
    const addrParts = [s.alamat || 'Desa Mahato, Kec. Tambusai Utara, Kab. Rokan Hulu, Riau'];
    if (s.npsn) addrParts.push('NPSN: ' + s.npsn);
    if (s.email) addrParts.push('Email: ' + s.email);
    const logoSrc = s.logoDataUrl || DEFAULT_LOGO_SVG;
    const kota = s.kecamatan || 'Tambusai Utara';
    const tglIndo = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const kepsek = s.kepsek || 'Drs. H. Ahmad Fauzi, M.Pd.';
    const nipKepsek = s.nipKepsek || '19680514 199303 1 004';
    const bendahara = s.bendahara || 'Siti Rahmawati, S.Pd.';
    const nipBendahara = s.nipBendahara || '19841122 201001 2 015';

    const chunks = [];
    if (!docs.length) {
      chunks.push([]);
    } else {
      for (let i = 0; i < docs.length; i += 4) {
        chunks.push(docs.slice(i, i + 4));
      }
    }

    return chunks
      .map((pageDocs, pageIdx) => {
        const gridHtml = !pageDocs.length
          ? `<div style="border:1.5px dashed #64748b;padding:36px 20px;text-align:center;color:#475569;font-size:10pt;margin:14px 0;">
               Belum ada foto dokumentasi yang diunggah untuk <strong>${escapeHtml(item.nomor)}</strong>.<br/>
               Silakan unggah foto pada menu <strong>Ruang Dokumentasi</strong> agar tercetak otomatis di sini.
             </div>`
          : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0;">
               ${pageDocs
                 .map(
                   (d, i) => `
                   <div style="border:1px solid #0f172a;padding:6px;background:#fff;page-break-inside:avoid;">
                     <div style="width:100%;height:195px;overflow:hidden;background:#f8fafc;display:flex;align-items:center;justify-content:center;border:1px solid #cbd5e1;">
                       <img src="${d.dataUrl}" alt="${escapeHtml(d.caption || d.kategori)}" style="max-width:100%;max-height:100%;object-fit:contain;" />
                     </div>
                     <div style="margin-top:6px;font-size:9pt;line-height:1.3;">
                       <div style="font-weight:700;">Foto ${pageIdx * 4 + i + 1} • ${escapeHtml(d.kategori || 'Dokumentasi Kegiatan')}</div>
                       <div>${escapeHtml(d.caption || item.uraian || '-')}</div>
                       ${d.tanggal ? `<div style="font-size:8pt;color:#475569;margin-top:2px;">Tanggal: ${escapeHtml(d.tanggal)}</div>` : ''}
                     </div>
                   </div>`
                 )
                 .join('')}
             </div>`;

        return `
          <div class="amprah-doc-page" style="page-break-before:always;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;font-size:10pt;line-height:1.35;">
            <div style="display:flex;align-items:center;gap:14px;border-bottom:3px double #000;padding-bottom:8px;margin-bottom:12px;font-family:Arial,Helvetica,sans-serif;">
              <img src="${logoSrc}" alt="Logo" style="width:62px;height:62px;object-fit:contain;flex-shrink:0;" />
              <div style="flex:1;text-align:center;line-height:1.24;">
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:14pt;font-weight:400;text-transform:uppercase;">${escapeHtml(kop1)}</div>
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:14pt;font-weight:400;text-transform:uppercase;">${escapeHtml(kop2)}</div>
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:16pt;font-weight:700;text-transform:uppercase;margin:1px 0;">${escapeHtml(sekolah)}</div>
                <div style="font-family:Arial,Helvetica,sans-serif;font-size:9pt;font-weight:400;margin-top:2px;">${escapeHtml(addrParts.join(' • '))}</div>
              </div>
              <div style="width:62px;flex-shrink:0;"></div>
            </div>
            <div style="text-align:center;margin:8px 0 10px;">
              <div style="font-size:12.5pt;font-weight:700;text-decoration:underline;text-transform:uppercase;">LAMPIRAN DOKUMENTASI KEGIATAN &amp; BUKTI PEMBAYARAN${chunks.length > 1 ? ' (HAL. ' + (pageIdx + 1) + ')' : ''}</div>
              <div style="font-size:10pt;margin-top:2px;"><strong>${escapeHtml(item.nomor)}</strong></div>
            </div>
            <table style="width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:6px;">
              <tr>
                <td style="width:140px;padding:2px 0;">Uraian Kegiatan</td>
                <td style="width:10px;">:</td>
                <td><strong>${escapeHtml(item.uraian || '-')}</strong></td>
              </tr>
              <tr>
                <td style="padding:2px 0;">Periode / Nominal</td>
                <td>:</td>
                <td>${escapeHtml(item.bulan || '-')} • <strong>${escapeHtml(item.nominal || '-')}</strong></td>
              </tr>
            </table>
            ${gridHtml}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:18px;text-align:center;font-size:9.5pt;page-break-inside:avoid;">
              <div>
                <div>Mengetahui,</div>
                <div style="font-weight:700;">Kepala Sekolah</div>
                <div style="height:50px;"></div>
                <div style="font-weight:700;text-decoration:underline;">${escapeHtml(kepsek)}</div>
                <div>NIP. ${escapeHtml(nipKepsek)}</div>
              </div>
              <div>
                <div>${escapeHtml(kota)}, ${escapeHtml(tglIndo)}</div>
                <div style="font-weight:700;">Bendahara BOSP</div>
                <div style="height:50px;"></div>
                <div style="font-weight:700;text-decoration:underline;">${escapeHtml(bendahara)}</div>
                <div>NIP. ${escapeHtml(nipBendahara)}</div>
              </div>
            </div>
          </div>`;
      })
      .join('');
  }

  window.SIMAS_AMPRAH_SHARED = {
    AMPRAH_STORE_KEY,
    DOCS_STORE_KEY,
    MONTHS_ID,
    ROMAN_MONTHS,
    DEFAULT_LOGO_SVG,
    escapeHtml,
    formatRupiah,
    parseRupiah,
    terbilang,
    formatSchoolCode,
    monthToRoman,
    normalizeBpuCode,
    extractBpuCode,
    formatBpuNumber,
    normalizeFullNomor,
    getDocStorageKey,
    getErkasBpuReferences,
    getDefaultAmprahItems,
    loadCustomAmprahItems,
    getAllAmprahItems,
    loadAllDocsMap,
    saveAllDocsMap,
    getDocsForNomor,
    countDocsForNomor,
    addDocToNomor,
    updateDocMeta,
    removeDocFromNomor,
    compressImageFile,
    openDokumentasiScreen,
    consumeDokumentasiTarget,
    renderLampiranDokumentasiHtml
  };
})();
