/**
 * SIMAS Terpadu — Module Navigation, Live Settings Sync, Theme & Pipeline Bridge
 * Dimuat non-invasif di seluruh 44 layar modul agar:
 * 1. Navigasi internal Stitch (sidebar/nav/tombol aksi) aktif berpindah layar.
 * 2. Identitas sekolah, pejabat, pagu BOSP, pola penomoran & URL QR tersinkronisasi live.
 * 3. Harmonisasi tema (Identitas Tiap Modul vs Tema Institusional Seragam) berlaku real-time.
 * 4. Impor data lintas modul (PBD -> e-RKAS, Belanja -> SIBAS, Amprah -> BKU) tampil rapi.
 * 5. Tidak mengurangi struktur asli layar modul sedikit pun.
 */
(function () {
  if (window.__SIMAS_BRIDGE_INITIALIZED__) return;
  window.__SIMAS_BRIDGE_INITIALIZED__ = true;

  const pathParts = decodeURIComponent(window.location.pathname).replace(/\\/g, '/').split('/');
  const modIdx = pathParts.lastIndexOf('modules');
  const currentModuleId = modIdx >= 0 ? pathParts[modIdx + 1] : '';
  const currentScreenId = modIdx >= 0 ? pathParts[modIdx + 2] : '';

  const normalize = (str) =>
    (str || '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  function getCleanText(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('.material-symbols-outlined, .material-icons, svg, .sr-only').forEach((n) => n.remove());
    return normalize(clone.textContent);
  }

  // Peta navigasi internal per modul
  const MODULE_ROUTES = {
    'amprah-kwitansi': [
      { match: ['beranda'], screen: 'beranda_dashboard' },
      { match: ['amprah'], screen: 'amprah_daftar_form' },
      { match: ['kwitansi'], screen: 'kwitansi' },
      { match: ['daftar pegawai', 'pegawai'], screen: 'daftar_pegawai' },
      { match: ['laporan'], screen: 'laporan' },
      { match: ['pengaturan'], screen: 'pengaturan' }
    ],
    'daftar-belanja': [
      { match: ['dashboard'], module: 'e-rkas', screen: '1._penganggaran_home' },
      { match: ['daftar belanja', 'batal', 'kembali'], screen: 'daftar_belanja' },
      { match: ['inventaris / kib', 'inventaris', 'kib'], module: 'sibas-aset', screen: 'data_inventaris_buku_induk' },
      { match: ['tambah belanja', 'tambah data', 'edit'], screen: 'modal_tambah_edit_belanja' },
      { match: ['pratinjau cetak', 'cetak f4', 'cetak'], screen: 'cetak_f4_preview' },
      { match: ['hapus'], screen: 'konfirmasi_hapus' },
      { match: ['pengaturan'], action: 'OPEN_GLOBAL_SETTINGS' }
    ],
    'e-rkas': [
      { match: ['penganggaran'], screen: '1._penganggaran_home' },
      { match: ['menyusun kertas kerja', 'kertas kerja', 'aktifkan kertas kerja', 'buka kertas kerja', 'isi kertas kerja'], screen: '2._menyusun_kertas_kerja' },
      { match: ['review', 'grafik proporsi', 'pratinjau'], screen: '3._review_grafik_proporsi' },
      { match: ['pergeseran', 'perubahan'], screen: '4._editor_pergeseran_perubahan' },
      { match: ['penatausahaan'], screen: '5._penatausahaan_bku' },
      { match: ['lembar bku', 'buka bku', 'kelola bku', 'juni 2026', 'mei 2026', 'april 2026'], screen: '6._lembar_bku_bulanan' },
      { match: ['tambah pembelanjaan', 'catat pengeluaran', 'input belanja'], screen: '7._wizard_tambah_pembelanjaan' },
      { match: ['pengesahan'], screen: '8._pengesahan_verifikator' },
      { match: ['arsip'], screen: '9._arsip_dokumen' },
      { match: ['pengaturan'], action: 'OPEN_GLOBAL_SETTINGS' }
    ],
    'generator-pbd': [
      { match: ['1. upload', 'upload'], screen: '1._upload_rapor_pendidikan' },
      { match: ['2. identitas', 'identitas sekolah'], screen: '2._identitas_sekolah' },
      { match: ['3. matriks rkjm', 'matriks rkjm', 'rkjm'], screen: '3._matriks_rkjm_4_tahun' },
      { match: ['4. rkt', 'rkt'], screen: '4._rkt' },
      { match: ['5. kertas kerja', 'pra-arkas', 'pra arkas'], screen: '5._kertas_kerja_pra_arkas' },
      { match: ['6. unduh', 'unduh dokumen'], screen: '6._unduh_dokumen' }
    ],
    'kkg-kkks': [
      { match: ['beranda'], screen: 'beranda_kkg_kkks' },
      { match: ['kalender'], screen: 'kalender_kkg_kkks' },
      { match: ['data sekolah', 'data'], screen: 'data_sekolah_guru_kkg_kkks' },
      { match: ['materi & tutor', 'materi'], screen: 'materi_tutor_kkg_kkks' },
      { match: ['dokumentasi'], screen: 'dokumentasi_kkg_kkks' },
      { match: ['kepengurusan'], screen: 'kepengurusan_kkg_kkks' },
      { match: ['laporan'], screen: 'laporan_kkg_kkks' },
      { match: ['pengaturan'], screen: 'pengaturan_kkg_kkks' }
    ],
    'surat-sekolah': [
      { match: ['dashboard'], screen: 'dashboard_surat_sekolah_v2.0' },
      { match: ['buat surat'], screen: 'buat_surat_form_pratinjau_draf' },
      { match: ['cetak surat'], screen: 'cetak_surat_cetak_massal' },
      { match: ['surat masuk'], screen: 'arsip_surat_masuk_catat_surat_masuk' },
      { match: ['surat keluar'], screen: 'arsip_surat_keluar' },
      { match: ['grafik statistik', 'buku agenda'], screen: 'grafik_statistik_buku_agenda' },
      { match: ['kelola template', 'pengaturan'], screen: 'pengaturan_sekolah_pratinjau_kop' },
      { match: ['pengguna', 'data referensi'], action: 'OPEN_GLOBAL_SETTINGS' }
    ],
    'sibas-aset': [
      { match: ['dashboard', 'rekap kondisi'], screen: 'dashboard_rekapitulasi' },
      { match: ['data inventaris', 'buku induk'], screen: 'data_inventaris_buku_induk' },
      { match: ['kir per ruangan'], screen: 'kir_per_ruangan' },
      { match: ['cetak kir'], screen: 'cetak_kir' },
      { match: ['pengaturan'], action: 'OPEN_GLOBAL_SETTINGS' }
    ]
  };

  function postToShell(payload) {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(Object.assign({ source: 'SIMAS_MODULE_BRIDGE' }, payload), '*');
    }
  }

  function findRoute(el) {
    const routes = MODULE_ROUTES[currentModuleId];
    if (!routes) return null;
    if (el.closest('#simas-bridge-sync-pill, #simas-pipeline-import-box')) return null;

    const text = getCleanText(el);
    if (!text) return null;

    const inNav = !!el.closest('nav, aside, [role="navigation"]');
    const isLink = el.tagName === 'A';
    const href = isLink ? (el.getAttribute('href') || '').trim() : '';
    if (isLink && href && !href.startsWith('#') && !href.startsWith('javascript')) return null;

    for (const r of routes) {
      for (const kw of r.match) {
        if (inNav) {
          if (text === kw || text.startsWith(kw) || text.includes(kw)) return r;
        } else {
          if (el.classList.contains('tab-btn')) return null;
          if (
            (text === kw || (kw.length >= 6 && text.includes(kw))) &&
            (r.screen !== currentScreenId || r.module || r.action)
          ) {
            return r;
          }
        }
      }
    }
    return null;
  }

  document.addEventListener(
    'click',
    function (e) {
      const target = e.target.closest('a, button');
      if (!target) return;
      if (target.closest('#simas-bridge-sync-pill, #simas-pipeline-import-box')) return;

      const txt = getCleanText(target);
      if (
        (currentScreenId.includes('cetak') || currentScreenId.includes('preview')) &&
        (txt === 'cetak' || txt.includes('cetak sekarang') || txt.includes('print'))
      ) {
        return;
      }

      const route = findRoute(target);
      if (!route) return;

      if (
        currentModuleId === 'daftar-belanja' &&
        currentScreenId === 'daftar_belanja' &&
        (txt === 'batal' || txt === 'kembali')
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      if (route.action === 'OPEN_GLOBAL_SETTINGS') {
        postToShell({ type: 'OPEN_GLOBAL_SETTINGS', fromModule: currentModuleId });
      } else {
        postToShell({
          type: 'NAVIGATE_SCREEN',
          moduleId: route.module || currentModuleId,
          screenId: route.screen
        });
      }
    },
    true
  );

  // =========================================================================
  // LIVE SYNC ENGINE: Pengaturan Terpusat -> Seluruh 44 Layar Modul
  // =========================================================================
  const originalTextMap = new WeakMap();

  function formatRupiah(num) {
    return 'Rp ' + Math.round(Number(num) || 0).toLocaleString('id-ID');
  }

  function applyTextSync(state) {
    if (!state || !state.school || !state.officials) return;
    const s = state.school;
    const o = state.officials;
    const schoolUpper = (s.namaSekolah || 'SDN 039 Tambusai Utara').toUpperCase();
    const schoolTitle = s.namaSekolah || 'SDN 039 Tambusai Utara';
    const shortCode = s.singkatan || 'SDN039TU';

    // Daftar pola dummy lintas modul untuk diselaraskan ke Single Source of Truth
    const replacements = [
      [/SMP NEGERI 1 NUSANTARA/g, schoolUpper],
      [/SMPN 1 Nusantara/gi, schoolTitle],
      [/SMPN 1/g, schoolTitle],
      [/SMPN1/g, shortCode],
      [/SDN 01 HARAPAN BANGSA/g, schoolUpper],
      [/SDN 01 Harapan Bangsa/gi, schoolTitle],
      [/SD Negeri 01 Harapan/gi, schoolTitle],
      [/SDN 01 MERDEKA/g, schoolUpper],
      [/SDN 01 Merdeka/gi, schoolTitle],
      [/SDN 01 Jakarta Pusat/gi, schoolTitle],
      [/SDN 039 TAMBUSAI UTARA/g, schoolUpper],
      [/SDN 039 Tambusai Utara/gi, schoolTitle],
      [/SDN039TU/g, shortCode],
      [/PEMERINTAH KOTA NUSANTARA/gi, s.kopBaris1 || 'PEMERINTAH KABUPATEN ROKAN HULU'],
      [/DINAS PENDIDIKAN DAN KEBUDAYAAN/gi, s.kopBaris2 || 'DINAS PENDIDIKAN PEMUDA DAN OLAHRAGA'],
      [/Dinas Pendidikan Kota Bandung/gi, s.dinas || 'Dinas Pendidikan Pemuda dan Olahraga Kab. Rokan Hulu'],
      [/20104512|20100123|20104567|20245678/g, s.npsn || '10495762'],
      [/Drs\.\s*Budi Santoso,\s*M\.Pd\.|Drs\.\s*H\.\s*Ahmad Fauzi,\s*M\.Pd\./g, o.kepalaSekolah || 'Drs. H. Ahmad Fauzi, M.Pd.'],
      [/19680514\s*199303\s*1\s*004|19680512\s*199412\s*1\s*003|19720514\s*199803\s*1\s*004|19750412\s*200003\s*1\s*004|19680512\s*199403\s*1\s*007|19720415\s*199802\s*1\s*003/g, o.nipKepsek || '19680514 199303 1 004'],
      [/Siti Rahmawati,\s*S\.Pd\./g, o.bendahara || 'Siti Rahmawati, S.Pd.'],
      [/19841122\s*201001\s*2\s*015|19840817\s*201001\s*2\s*012|19840512\s*201001\s*2\s*014/g, o.nipBendahara || '19841122 201001 2 015']
    ];

    // Di modul KKG/KKKS, jangan timpa nama sekolah gugus lain (SDN 016/024/034), hanya selaraskan sekolah utama & dummy
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest('#simas-bridge-sync-pill, #simas-pipeline-import-box')) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.trim().length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);

    nodes.forEach((node) => {
      if (!originalTextMap.has(node)) {
        originalTextMap.set(node, node.nodeValue);
      }
      const orig = originalTextMap.get(node);
      let updated = orig;
      for (const [rx, val] of replacements) {
        updated = updated.replace(rx, val);
      }
      if (updated !== node.nodeValue) {
        node.nodeValue = updated;
      }
    });
  }

  function applyFormInputSync(state) {
    if (!state) return;
    const s = state.school || {};
    const o = state.officials || {};
    const b = state.budget || {};
    const n = state.numbering || {};
    const totalPagu =
      (Number(b.paguReguler) || 0) +
      (Number(b.paguKinerja) || 0) +
      (Number(b.paguDaerah) || 0) +
      (Number(b.silpa) || 0);

    const fieldMatchers = [
      { keys: ['nama sekolah'], val: s.namaSekolah },
      { keys: ['singkatan'], val: s.singkatan },
      { keys: ['npsn'], val: s.npsn },
      { keys: ['kop instansi', 'baris 1'], val: s.kopBaris1 },
      { keys: ['kop dinas', 'baris 2'], val: s.kopBaris2 },
      { keys: ['dinas'], val: s.dinas },
      { keys: ['alamat sekolah', 'alamat lengkap'], val: s.alamat },
      { keys: ['nama kepala sekolah', 'kepala sekolah'], val: o.kepalaSekolah },
      { keys: ['nip kepala sekolah'], val: o.nipKepsek },
      { keys: ['nama bendahara', 'bendahara'], val: o.bendahara },
      { keys: ['nip bendahara'], val: o.nipBendahara },
      { keys: ['ketua komite'], val: o.ketuaKomite },
      { keys: ['pagu bosp'], val: formatRupiah(totalPagu) },
      { keys: ['pola nomor kwitansi', 'bpu'], val: n.polaKwitansi },
      { keys: ['url frontend', 'qr verifikasi'], val: n.urlQrVerifikasi }
    ];

    document.querySelectorAll('label').forEach((lbl) => {
      const lblText = normalize(lbl.textContent);
      const container = lbl.parentElement;
      if (!container) return;
      const input =
        (lbl.htmlFor && document.getElementById(lbl.htmlFor)) ||
        container.querySelector('input:not([type="file"]):not([type="checkbox"]):not([type="radio"]), textarea');
      if (!input) return;

      // Khusus label "Tahun" saja di PBD
      if (lblText === 'tahun') {
        input.value = b.tahunAnggaran || '2026';
        return;
      }
      if (lblText === 'nip' && currentModuleId === 'generator-pbd') {
        input.value = o.nipKepsek || '';
        return;
      }

      for (const fm of fieldMatchers) {
        if (fm.val && fm.keys.some((k) => lblText.includes(k))) {
          input.value = fm.val;
          break;
        }
      }
    });
  }

  // Harmonisasi Tema Visual (Proposal #6)
  function applyThemeMode(state) {
    const mode = state && state.appearance ? state.appearance.themeMode : 'module';
    const existing = document.getElementById('simas-unified-theme');
    if (mode !== 'unified') {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    const style = document.createElement('style');
    style.id = 'simas-unified-theme';
    style.textContent = `
      /* SIMAS Unified Institutional Blue Theme Override (Non-Destructive) */
      body {
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif !important;
        background-color: #f4f7fb !important;
      }
      h1, h2, h3, .font-headline, .font-serif {
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif !important;
      }
      aside, .bg-primary, .bg-\\[\\#003441\\], .bg-\\[\\#0f4c5c\\], .bg-\\[\\#022448\\] {
        --tw-bg-opacity: 1;
      }
      /* Selaraskan palet Editorial Teal/Cream Amprah ke Biru Institusional SIMAS */
      .bg-\\[\\#F5F1E8\\], .bg-\\[\\#FFFDF8\\], .bg-surface {
        background-color: #f4f7fb !important;
      }
      .bg-\\[\\#003441\\], .bg-primary {
        background-color: #0b1c36 !important;
      }
      .bg-\\[\\#0f4c5c\\], .bg-primary-container {
        background-color: #1d4ed8 !important;
      }
      .text-\\[\\#003441\\], .text-primary {
        color: #1e3a8a !important;
      }
      .border-\\[\\#003441\\], .border-primary {
        border-color: #1d4ed8 !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Banner non-invasif pada layar pengaturan bawaan modul
  function renderSyncPill(state) {
    const isSettingsScreen =
      currentScreenId.includes('pengaturan') || currentScreenId.includes('identitas_sekolah');
    const existing = document.getElementById('simas-bridge-sync-pill');
    if (!isSettingsScreen || !(state && state.appearance && state.appearance.showSyncBanner)) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;

    const pill = document.createElement('div');
    pill.id = 'simas-bridge-sync-pill';
    pill.style.cssText =
      'position:fixed;bottom:16px;right:16px;z-index:9999;background:#0b1c36;color:#fff;padding:9px 14px;border-radius:12px;font-family:"Plus Jakarta Sans",sans-serif;font-size:12px;display:flex;align-items:center;gap:10px;box-shadow:0 10px 28px rgba(11,28,54,.28);border:1px solid rgba(147,197,253,.35);';
    pill.innerHTML = `
      <span style="width:8px;height:8px;border-radius:999px;background:#22c55e;display:inline-block;flex-shrink:0"></span>
      <span>Tersinkronisasi dengan <strong>Pengaturan Terpusat SIMAS</strong></span>
      <button type="button" id="simasOpenGlobalBtn" style="background:#2563eb;color:#fff;border:none;border-radius:7px;padding:5px 10px;font-size:11.5px;font-weight:700;cursor:pointer;">Edit Pusat</button>
    `;
    document.body.appendChild(pill);
    pill.querySelector('#simasOpenGlobalBtn').addEventListener('click', () => {
      postToShell({ type: 'OPEN_GLOBAL_SETTINGS', fromModule: currentModuleId });
    });
  }

  // Panel Impor Data Masuk Lintas Modul (Proposal #5)
  function renderImportedPipelineItems(items) {
    if (!items || !items.length) return;
    let box = document.getElementById('simas-pipeline-import-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'simas-pipeline-import-box';
      box.style.cssText =
        'margin:16px 20px;padding:14px 16px;border-radius:12px;background:#f0fdf4;border:1px solid #86efac;font-family:"Plus Jakarta Sans",Inter,sans-serif;color:#14532d;box-shadow:0 4px 12px rgba(22,163,74,.08);';
      const targetContainer = document.querySelector('main') || document.body;
      targetContainer.insertBefore(box, targetContainer.firstChild);
    }

    const rows = items
      .map(
        (it) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px;background:#ffffff;border:1px solid #bbf7d0;border-radius:8px;margin-top:8px;font-size:12.5px;">
        <div>
          <div style="font-weight:700;color:#0f172a">${it.title}</div>
          <div style="font-size:11.5px;color:#475569">${it.code} • ${it.qty} • Dikirim ${it.createdAt}</div>
        </div>
        <div style="font-weight:800;color:#15803d;white-space:nowrap">${formatRupiah(it.amount)}</div>
      </div>`
      )
      .join('');

    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div style="font-weight:800;font-size:13px;">✓ Data Terimpor dari Modul Terintegrasi (${items.length} item)</div>
        <button type="button" id="simasCloseImportBox" style="background:#dcfce7;border:1px solid #86efac;color:#166534;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">Sembunyikan</button>
      </div>
      ${rows}
    `;
    box.querySelector('#simasCloseImportBox').addEventListener('click', () => box.remove());
  }

  // Terima perintah & state sinkronisasi dari Shell Utama
  window.addEventListener('message', function (event) {
    const data = event && event.data;
    if (!data || data.source !== 'SIMAS_SHELL') return;

    if (data.type === 'PRINT_SCREEN') {
      window.print();
    } else if (data.type === 'SYNC_STATE' && data.state) {
      applyTextSync(data.state);
      applyFormInputSync(data.state);
      applyThemeMode(data.state);
      renderSyncPill(data.state);
    } else if (data.type === 'INJECT_PIPELINE_ITEMS') {
      renderImportedPipelineItems(data.items || []);
    }
  });

  // Beri tahu shell bahwa layar siap menerima SYNC_STATE
  postToShell({
    type: 'SCREEN_READY',
    moduleId: currentModuleId,
    screenId: currentScreenId,
    title: document.title
  });
})();
