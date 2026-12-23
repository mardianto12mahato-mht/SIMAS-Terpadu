/**
 * Presensi Kegiatan Online — Mesin Laporan Kegiatan Siap Print Out (A4 / F4) & Ekspor Excel CSV
 * Menarik Kop Surat Resmi 2 Logo + Kepala Sekolah otomatis dari Pengaturan Terpusat SIMAS Terpadu.
 */
(function () {
  const BULAN_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const DEFAULT_LOGO_KIRI = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="#0f766e" stroke="#f59e0b" stroke-width="4"/><text x="40" y="46" font-family="Arial,sans-serif" font-size="18" font-weight="bold" fill="#fff" text-anchor="middle">SIMAS</text></svg>'
  );
  const DEFAULT_LOGO_KANAN = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><polygon points="40,5 73,23 73,57 40,75 7,57 7,23" fill="#1e3a8a" stroke="#60a5fa" stroke-width="3"/><text x="40" y="38" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#fff" text-anchor="middle">TUT WURI</text><text x="40" y="51" font-family="Arial,sans-serif" font-size="7.5" font-weight="bold" fill="#bfdbfe" text-anchor="middle">HANDAYANI</text></svg>'
  );

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTglIndo(iso) {
    if (!iso) return '-';
    const p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return iso;
    const y = Number(p[0]), m = Number(p[1]) - 1, d = Number(p[2]);
    if (isNaN(y) || m < 0 || m > 11 || isNaN(d)) return iso;
    return `${d} ${BULAN_ID[m]} ${y}`;
  }

  function formatHariTgl(iso) {
    if (!iso) return '-';
    const dt = new Date(String(iso).slice(0, 10) + 'T00:00:00');
    if (isNaN(dt.getTime())) return formatTglIndo(iso);
    return `${HARI_ID[dt.getDay()]}, ${formatTglIndo(iso)}`;
  }

  function renderKopHtml(school) {
    const s = school || {};
    const logoKiri = s.logoDataUrl || DEFAULT_LOGO_KIRI;
    const logoKanan = s.logoKananDataUrl || DEFAULT_LOGO_KANAN;
    const kop1 = s.kopBaris1 || 'PEMERINTAH KABUPATEN / KOTA';
    const kop2 = s.kopBaris2 || s.dinas || 'DINAS PENDIDIKAN';
    const nama = s.namaSekolah || 'SATUAN PENDIDIKAN / INSTANSI';
    const alamat = s.alamat || '';
    const kontak = [
      s.npsn ? 'NPSN: ' + s.npsn : '',
      s.telepon ? 'Telp. ' + s.telepon : '',
      s.email ? 'Email: ' + s.email : ''
    ].filter(Boolean).join(' • ');

    return `
      <header class="rpt-kop">
        <img class="rpt-logo" src="${esc(logoKiri)}" alt="Logo Instansi" />
        <div class="rpt-kop-center">
          <div class="rpt-kop-1">${esc(kop1)}</div>
          <div class="rpt-kop-2">${esc(kop2)}</div>
          <div class="rpt-kop-school">${esc(nama)}</div>
          ${alamat ? `<div class="rpt-kop-addr">${esc(alamat)}</div>` : ''}
          ${kontak ? `<div class="rpt-kop-addr">${esc(kontak)}</div>` : ''}
        </div>
        <img class="rpt-logo" src="${esc(logoKanan)}" alt="Logo Pendidikan" />
      </header>
      <div class="rpt-kop-rule"></div>
    `;
  }

  function renderStatusBadgePrint(status, metode, skor) {
    const st = String(status || 'Belum');
    if (st === 'Hadir') {
      const extra = metode === 'scan_wajah'
        ? `Scan Wajah${skor ? ' (' + skor + '%)' : ''}`
        : (metode === 'verifikasi_kamera' ? 'Kamera' : 'Manual');
      return `<span class="rpt-check">✔ Hadir</span><div class="rpt-sub-note">${esc(extra)}</div>`;
    }
    if (st === 'Izin') return `<span class="rpt-st rpt-st-i">Izin</span>`;
    if (st === 'Sakit') return `<span class="rpt-st rpt-st-s">Sakit</span>`;
    if (st === 'Alpa') return `<span class="rpt-st rpt-st-a">Alpa</span>`;
    return `<span class="rpt-st rpt-st-n">—</span>`;
  }

  /**
   * Laporan Mode A: Laporan Lengkap Per Pertemuan / Sesi Kegiatan
   */
  function buildSessionReportHtml(state, opts) {
    const jadwal = (state.jadwal || []).find((j) => j.id === opts.jadwalId);
    if (!jadwal) {
      return `<div class="rpt-empty">Pilih salah satu Jadwal Kegiatan terlebih dahulu untuk menampilkan pratinjau laporan siap cetak.</div>`;
    }

    const pelatihMap = {};
    (state.pelatih || []).forEach((p) => { pelatihMap[p.id] = p; });

    const hadirPelatihList = (state.hadirPelatih || []).filter((h) => h.jadwal_id === jadwal.id);
    // Pastikan pelatih utama jadwal tetap tampil walau belum paraf
    const pelatihRows = hadirPelatihList.slice();
    if (jadwal.pelatih_id && !pelatihRows.some((h) => h.pelatih_id === jadwal.pelatih_id)) {
      const m = pelatihMap[jadwal.pelatih_id] || {};
      pelatihRows.unshift({
        pelatih_id: jadwal.pelatih_id,
        pelatih_nama: jadwal.pelatih_nama || m.nama || '-',
        waktu_paraf: '-',
        status_hadir: 'Belum Paraf',
        paraf_data_url: '',
        materi_ringkas: jadwal.materi || '-'
      });
    }

    const hadirPesertaMap = {};
    (state.hadirPeserta || []).forEach((h) => {
      if (h.jadwal_id === jadwal.id) hadirPesertaMap[h.peserta_id] = h;
    });

    // Tampilkan semua peserta yang sesuai target kegiatan atau sudah tercatat hadir pada jadwal ini
    const activePeserta = (state.peserta || []).filter((p) => {
      if (hadirPesertaMap[p.id]) return true;
      if (String(p.status_aktif) === 'FALSE') return false;
      const target = String(jadwal.target_peserta || '').trim().toLowerCase();
      if (!target || target === 'semua peserta' || target === 'semua') return true;
      const keg = String(p.kegiatan_utama || '').toLowerCase();
      const kls = String(p.kelas_unit || '').toLowerCase();
      return keg.includes(target) || target.includes(keg) || kls.includes(target) || keg.includes(String(jadwal.nama_kegiatan || '').toLowerCase());
    });

    const stats = { hadir: 0, izin: 0, sakit: 0, alpa: 0, scan: 0 };
    activePeserta.forEach((p) => {
      const h = hadirPesertaMap[p.id];
      if (!h) return;
      if (h.status_hadir === 'Hadir') {
        stats.hadir++;
        if (h.metode === 'scan_wajah') stats.scan++;
      } else if (h.status_hadir === 'Izin') stats.izin++;
      else if (h.status_hadir === 'Sakit') stats.sakit++;
      else if (h.status_hadir === 'Alpa') stats.alpa++;
    });

    const dokList = (state.dokumentasi || []).filter((d) => d.jadwal_id === jadwal.id);
    const pctHadir = activePeserta.length ? Math.round((stats.hadir / activePeserta.length) * 100) : 0;

    const mainPelatihRec = pelatihRows.find((r) => r.paraf_data_url) || pelatihRows[0] || {};
    const mainPelatihMaster = pelatihMap[jadwal.pelatih_id] || {};
    const ttdPelatihNama = jadwal.pelatih_nama || mainPelatihMaster.nama || 'Pelatih Kegiatan';
    const ttdPelatihNip = mainPelatihMaster.nip_nik && mainPelatihMaster.nip_nik !== '-' ? 'NIP/ID. ' + mainPelatihMaster.nip_nik : '';
    const ttdPelatihParaf = (opts.showParafSign && (mainPelatihRec.paraf_data_url || mainPelatihMaster.paraf_data_url)) || '';

    const kepsekNama = (state.officials && state.officials.kepalaSekolah) || 'Kepala Sekolah';
    const kepsekNip = (state.officials && state.officials.nipKepsek) ? 'NIP. ' + state.officials.nipKepsek : '';
    const kota = opts.kotaCetak || ((state.school && state.school.alamat) ? state.school.alamat.split(',')[0] : '');

    let html = `<article class="rpt-sheet">`;
    if (opts.includeKop !== false) html += renderKopHtml(state.school);

    html += `
      <div class="rpt-title-block">
        <h1>LAPORAN PELAKSANAAN &amp; PRESENSI KEGIATAN</h1>
        <p>${esc(jadwal.nama_kegiatan)} • ${esc(jadwal.jenis_kegiatan || 'Kegiatan Sekolah')}</p>
      </div>

      <table class="rpt-meta-tbl">
        <tbody>
          <tr>
            <td class="lbl">Nama Kegiatan</td><td class="sep">:</td><td><strong>${esc(jadwal.nama_kegiatan)}</strong></td>
            <td class="lbl">Hari / Tanggal</td><td class="sep">:</td><td>${esc(formatHariTgl(jadwal.tanggal))}</td>
          </tr>
          <tr>
            <td class="lbl">Kategori / Jenis</td><td class="sep">:</td><td>${esc(jadwal.jenis_kegiatan || '-')}</td>
            <td class="lbl">Waktu Pelaksanaan</td><td class="sep">:</td><td>${esc(jadwal.jam_mulai || '-')} – ${esc(jadwal.jam_selesai || '-')} WIB</td>
          </tr>
          <tr>
            <td class="lbl">Pelatih / Pembina</td><td class="sep">:</td><td>${esc(ttdPelatihNama)}</td>
            <td class="lbl">Tempat / Lokasi</td><td class="sep">:</td><td>${esc(jadwal.lokasi || '-')}</td>
          </tr>
          <tr>
            <td class="lbl">Materi / Agenda</td><td class="sep">:</td><td colspan="4">${esc(jadwal.materi || '-')}</td>
          </tr>
          <tr>
            <td class="lbl">Ringkasan Kehadiran</td><td class="sep">:</td>
            <td colspan="4">
              Total Peserta: <strong>${activePeserta.length}</strong> &nbsp;|&nbsp;
              Hadir: <strong>${stats.hadir}</strong> (${pctHadir}%, Scan Wajah AI: ${stats.scan}) &nbsp;|&nbsp;
              Izin: <strong>${stats.izin}</strong> &nbsp;|&nbsp;
              Sakit: <strong>${stats.sakit}</strong> &nbsp;|&nbsp;
              Alpa: <strong>${stats.alpa}</strong>
            </td>
          </tr>
        </tbody>
      </table>
    `;

    if (opts.includePelatih !== false) {
      html += `
        <section class="rpt-section">
          <h2 class="rpt-sec-title">A. Daftar Hadir Pelatih / Pembina Kegiatan</h2>
          <table class="rpt-tbl">
            <thead>
              <tr>
                <th style="width:32px">No</th>
                <th>Nama Pelatih / Pembina</th>
                <th>NIP / Bidang</th>
                <th style="width:76px">Waktu</th>
                <th style="width:82px">Status</th>
                <th>Ringkasan Materi / Catatan</th>
                <th style="width:128px">Paraf Pelatih</th>
              </tr>
            </thead>
            <tbody>
              ${
                pelatihRows.length === 0
                  ? '<tr><td colspan="7" class="tc">Belum ada catatan kehadiran pelatih pada jadwal ini.</td></tr>'
                  : pelatihRows.map((h, idx) => {
                      const mp = pelatihMap[h.pelatih_id] || {};
                      return `<tr>
                        <td class="tc">${idx + 1}</td>
                        <td><strong>${esc(h.pelatih_nama || mp.nama || '-')}</strong></td>
                        <td>${esc(mp.bidang || '-')}${mp.nip_nik && mp.nip_nik !== '-' ? `<div class="rpt-sub-note">${esc(mp.nip_nik)}</div>` : ''}</td>
                        <td class="tc">${esc(h.waktu_paraf || '-')}</td>
                        <td class="tc"><strong>${esc(h.status_hadir || '-')}</strong></td>
                        <td>${esc(h.materi_ringkas || '-')}${h.catatan ? `<div class="rpt-sub-note">${esc(h.catatan)}</div>` : ''}</td>
                        <td class="tc rpt-paraf-cell">
                          ${
                            h.paraf_data_url
                              ? `<img class="rpt-paraf-img" src="${esc(h.paraf_data_url)}" alt="Paraf ${esc(h.pelatih_nama)}" />`
                              : '<span class="rpt-sub-note">(Belum paraf)</span>'
                          }
                        </td>
                      </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </section>
      `;
    }

    if (opts.includePeserta !== false) {
      html += `
        <section class="rpt-section">
          <h2 class="rpt-sec-title">B. Daftar Hadir Peserta Kegiatan (Verifikasi Scan Wajah &amp; Pelatih)</h2>
          <table class="rpt-tbl">
            <thead>
              <tr>
                <th style="width:32px">No</th>
                <th style="width:74px">Kode/NIS</th>
                <th>Nama Peserta</th>
                <th style="width:92px">Kelas / Unit</th>
                <th style="width:32px">L/P</th>
                <th style="width:68px">Waktu</th>
                <th style="width:118px">Kehadiran (✔)</th>
                ${opts.includeProofThumb ? '<th style="width:54px">Bukti</th>' : ''}
                <th>Verifikator / Ket.</th>
              </tr>
            </thead>
            <tbody>
              ${
                activePeserta.length === 0
                  ? `<tr><td colspan="${opts.includeProofThumb ? 9 : 8}" class="tc">Belum ada data peserta untuk kegiatan ini.</td></tr>`
                  : activePeserta.map((p, idx) => {
                      const h = hadirPesertaMap[p.id];
                      return `<tr>
                        <td class="tc">${idx + 1}</td>
                        <td class="tc mono">${esc(p.kode_peserta || '-')}</td>
                        <td><strong>${esc(p.nama)}</strong></td>
                        <td class="tc">${esc(p.kelas_unit || '-')}</td>
                        <td class="tc">${esc(p.jenis_kelamin || 'L')}</td>
                        <td class="tc mono">${esc(h ? (h.waktu_hadir || '-') : '-')}</td>
                        <td class="tc">${h ? renderStatusBadgePrint(h.status_hadir, h.metode, h.skor_wajah) : '<span class="rpt-st rpt-st-n">Belum Hadir</span>'}</td>
                        ${
                          opts.includeProofThumb
                            ? `<td class="tc">${h && h.foto_bukti_url ? `<img class="rpt-proof-thumb" src="${esc(h.foto_bukti_url)}" alt="Bukti" />` : '-'}</td>`
                            : ''
                        }
                        <td>${h ? esc(h.pelatih_verifikasi || '-') : '-'}${h && h.catatan ? `<div class="rpt-sub-note">${esc(h.catatan)}</div>` : ''}</td>
                      </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </section>
      `;
    }

    if (opts.includeDok !== false) {
      html += `
        <section class="rpt-section rpt-dok-section">
          <h2 class="rpt-sec-title">C. Lampiran Dokumentasi Kegiatan (${dokList.length} Foto)</h2>
          ${
            dokList.length === 0
              ? '<p class="rpt-sub-note">Belum ada foto dokumentasi yang diunggah pada pertemuan ini.</p>'
              : `<div class="rpt-dok-grid">
                  ${dokList.map((d, i) => `
                    <figure class="rpt-dok-card">
                      <img src="${esc(d.foto_url)}" alt="${esc(d.judul)}" />
                      <figcaption>
                        <strong>Foto ${i + 1}: ${esc(d.judul)}</strong>
                        <span>${esc(d.kategori || 'Pelaksanaan')} • ${esc(formatTglIndo(d.tanggal))} ${esc(d.waktu_ambil || '')}</span>
                        ${d.keterangan ? `<p>${esc(d.keterangan)}</p>` : ''}
                      </figcaption>
                    </figure>
                  `).join('')}
                </div>`
          }
        </section>
      `;
    }

    if (opts.includeTtd !== false) {
      html += `
        <section class="rpt-sign-grid">
          <div class="rpt-sign-box">
            <div>Mengetahui,</div>
            <div>Kepala Sekolah / Pimpinan</div>
            <div class="rpt-sign-space"></div>
            <div class="rpt-sign-name">${esc(kepsekNama)}</div>
            ${kepsekNip ? `<div class="rpt-sign-nip">${esc(kepsekNip)}</div>` : ''}
          </div>
          <div class="rpt-sign-box">
            <div>${esc(kota ? kota + ', ' : '')}${esc(formatTglIndo(jadwal.tanggal))}</div>
            <div>Pelatih / Pembina Kegiatan</div>
            <div class="rpt-sign-space">
              ${ttdPelatihParaf ? `<img class="rpt-sign-paraf" src="${esc(ttdPelatihParaf)}" alt="Paraf Pelatih" />` : ''}
            </div>
            <div class="rpt-sign-name">${esc(ttdPelatihNama)}</div>
            ${ttdPelatihNip ? `<div class="rpt-sign-nip">${esc(ttdPelatihNip)}</div>` : ''}
          </div>
        </section>
      `;
    }

    html += `</article>`;
    return html;
  }

  /**
   * Laporan Mode B: Rekapitulasi Periode / Bulanan (Matriks Kehadiran ✔ + Rekap Pelatih + Dokumentasi)
   */
  function buildMonthlyReportHtml(state, opts) {
    const bulan = opts.bulan || ''; // 'YYYY-MM'
    const jenisFilter = opts.jenisKegiatan || '';

    const jadwalList = (state.jadwal || [])
      .filter((j) => {
        const okBulan = !bulan || String(j.tanggal || '').startsWith(bulan);
        const okJenis = !jenisFilter || String(j.jenis_kegiatan || '') === jenisFilter;
        return okBulan && okJenis;
      })
      .sort((a, b) => String(a.tanggal || '').localeCompare(String(b.tanggal || '')));

    const periodeLabel = bulan
      ? `${BULAN_ID[Math.max(0, Number(bulan.split('-')[1]) - 1)] || ''} ${bulan.split('-')[0]}`
      : 'Semua Periode';

    const jadwalIds = new Set(jadwalList.map((j) => j.id));
    const hadirPelatih = (state.hadirPelatih || []).filter((h) => jadwalIds.has(h.jadwal_id));
    const hadirPeserta = (state.hadirPeserta || []).filter((h) => jadwalIds.has(h.jadwal_id));
    const dokList = (state.dokumentasi || []).filter((d) => jadwalIds.has(d.jadwal_id));

    const hpIndex = {};
    hadirPeserta.forEach((h) => {
      hpIndex[h.peserta_id + '|' + h.jadwal_id] = h;
    });

    const pesertaList = (state.peserta || []).filter((p) => String(p.status_aktif) !== 'FALSE');
    const kepsekNama = (state.officials && state.officials.kepalaSekolah) || 'Kepala Sekolah';
    const kepsekNip = (state.officials && state.officials.nipKepsek) ? 'NIP. ' + state.officials.nipKepsek : '';
    const todayStr = formatTglIndo(new Date().toISOString().slice(0, 10));

    let html = `<article class="rpt-sheet">`;
    if (opts.includeKop !== false) html += renderKopHtml(state.school);

    html += `
      <div class="rpt-title-block">
        <h1>REKAPITULASI PRESENSI &amp; LAPORAN KEGIATAN</h1>
        <p>Periode: ${esc(periodeLabel)} ${jenisFilter ? '• Kategori: ' + esc(jenisFilter) : '• Semua Kegiatan'} (${jadwalList.length} Pertemuan)</p>
      </div>
    `;

    if (opts.includePelatih !== false) {
      html += `
        <section class="rpt-section">
          <h2 class="rpt-sec-title">A. Rekapitulasi Kehadiran &amp; Paraf Pelatih (${hadirPelatih.length} Catatan)</h2>
          <table class="rpt-tbl">
            <thead>
              <tr>
                <th style="width:30px">No</th>
                <th style="width:92px">Tanggal</th>
                <th>Kegiatan</th>
                <th>Nama Pelatih</th>
                <th style="width:68px">Status</th>
                <th>Materi</th>
                <th style="width:110px">Paraf</th>
              </tr>
            </thead>
            <tbody>
              ${
                jadwalList.length === 0
                  ? '<tr><td colspan="7" class="tc">Belum ada jadwal kegiatan pada periode ini.</td></tr>'
                  : jadwalList.map((j, idx) => {
                      const rec = hadirPelatih.find((h) => h.jadwal_id === j.id);
                      return `<tr>
                        <td class="tc">${idx + 1}</td>
                        <td class="tc">${esc(formatTglIndo(j.tanggal))}</td>
                        <td><strong>${esc(j.nama_kegiatan)}</strong></td>
                        <td>${esc((rec && rec.pelatih_nama) || j.pelatih_nama || '-')}</td>
                        <td class="tc"><strong>${esc(rec ? rec.status_hadir : 'Belum')}</strong></td>
                        <td>${esc((rec && rec.materi_ringkas) || j.materi || '-')}</td>
                        <td class="tc rpt-paraf-cell">${rec && rec.paraf_data_url ? `<img class="rpt-paraf-img" src="${esc(rec.paraf_data_url)}" alt="Paraf" />` : '-'}</td>
                      </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </section>
      `;
    }

    if (opts.includePeserta !== false) {
      const cols = jadwalList.slice(0, 12);
      html += `
        <section class="rpt-section">
          <h2 class="rpt-sec-title">B. Matriks Daftar Hadir Peserta (✔ = Hadir, I = Izin, S = Sakit, A = Alpa)</h2>
          <table class="rpt-tbl rpt-matrix">
            <thead>
              <tr>
                <th style="width:28px">No</th>
                <th>Nama Peserta</th>
                <th style="width:70px">Kelas/Unit</th>
                ${cols.map((j, i) => `<th class="tc" style="width:36px" title="${esc(j.nama_kegiatan)}">P${i + 1}<div class="rpt-sub-note">${esc(String(j.tanggal || '').slice(5))}</div></th>`).join('')}
                <th style="width:34px">H</th>
                <th style="width:34px">I</th>
                <th style="width:34px">S</th>
                <th style="width:34px">A</th>
                <th style="width:44px">%</th>
              </tr>
            </thead>
            <tbody>
              ${
                pesertaList.length === 0
                  ? `<tr><td colspan="${cols.length + 8}" class="tc">Belum ada data peserta.</td></tr>`
                  : pesertaList.map((p, idx) => {
                      let cH = 0, cI = 0, cS = 0, cA = 0;
                      const cells = cols.map((j) => {
                        const h = hpIndex[p.id + '|' + j.id];
                        if (!h) return '<td class="tc">·</td>';
                        if (h.status_hadir === 'Hadir') { cH++; return '<td class="tc rpt-check-cell">✔</td>'; }
                        if (h.status_hadir === 'Izin') { cI++; return '<td class="tc">I</td>'; }
                        if (h.status_hadir === 'Sakit') { cS++; return '<td class="tc">S</td>'; }
                        if (h.status_hadir === 'Alpa') { cA++; return '<td class="tc">A</td>'; }
                        return '<td class="tc">·</td>';
                      }).join('');
                      const pct = cols.length ? Math.round((cH / cols.length) * 100) : 0;
                      return `<tr>
                        <td class="tc">${idx + 1}</td>
                        <td><strong>${esc(p.nama)}</strong></td>
                        <td class="tc">${esc(p.kelas_unit || '-')}</td>
                        ${cells}
                        <td class="tc"><strong>${cH}</strong></td>
                        <td class="tc">${cI}</td>
                        <td class="tc">${cS}</td>
                        <td class="tc">${cA}</td>
                        <td class="tc"><strong>${pct}%</strong></td>
                      </tr>`;
                    }).join('')
              }
            </tbody>
          </table>
        </section>
      `;
    }

    if (opts.includeDok !== false && dokList.length > 0) {
      html += `
        <section class="rpt-section rpt-dok-section">
          <h2 class="rpt-sec-title">C. Dokumentasi Kegiatan Periode ${esc(periodeLabel)} (${dokList.length} Foto)</h2>
          <div class="rpt-dok-grid">
            ${dokList.slice(0, 12).map((d, i) => `
              <figure class="rpt-dok-card">
                <img src="${esc(d.foto_url)}" alt="${esc(d.judul)}" />
                <figcaption>
                  <strong>Foto ${i + 1}: ${esc(d.judul)}</strong>
                  <span>${esc(formatTglIndo(d.tanggal))} • ${esc(d.kategori || 'Kegiatan')}</span>
                </figcaption>
              </figure>
            `).join('')}
          </div>
        </section>
      `;
    }

    if (opts.includeTtd !== false) {
      html += `
        <section class="rpt-sign-grid">
          <div class="rpt-sign-box">
            <div>Mengetahui,</div>
            <div>Kepala Sekolah / Pimpinan</div>
            <div class="rpt-sign-space"></div>
            <div class="rpt-sign-name">${esc(kepsekNama)}</div>
            ${kepsekNip ? `<div class="rpt-sign-nip">${esc(kepsekNip)}</div>` : ''}
          </div>
          <div class="rpt-sign-box">
            <div>Dicetak pada ${esc(todayStr)}</div>
            <div>Koordinator / Admin Kegiatan</div>
            <div class="rpt-sign-space"></div>
            <div class="rpt-sign-name">${esc((state.me && state.me.nama) || 'Admin / Pelatih')}</div>
          </div>
        </section>
      `;
    }

    html += `</article>`;
    return html;
  }

  function applyPageStyle(paper, orientation) {
    let styleEl = document.getElementById('dynamicPrintPageStyle');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'dynamicPrintPageStyle';
      document.head.appendChild(styleEl);
    }
    const size = paper === 'A4'
      ? (orientation === 'landscape' ? '297mm 210mm' : '210mm 297mm')
      : (orientation === 'landscape' ? '330mm 215mm' : '215mm 330mm');
    styleEl.textContent = `@page { size: ${size}; margin: 12mm 13mm; }`;
  }

  function triggerPrint(jobName, paper, orientation) {
    applyPageStyle(paper || 'F4', orientation || 'portrait');
    if (window.AndroidBridge && typeof window.AndroidBridge.printCurrentPage === 'function') {
      window.AndroidBridge.printCurrentPage(jobName || 'Laporan_Presensi_Kegiatan', orientation || 'portrait', paper || 'F4');
      return;
    }
    window.print();
  }

  function downloadCsv(filename, rows) {
    const csvLines = rows.map((row) =>
      row.map((cell) => {
        const s = String(cell == null ? '' : cell).replace(/"/g, '""');
        return `"${s}"`;
      }).join(',')
    );
    const csvContent = '\uFEFF' + csvLines.join('\r\n');

    if (window.AndroidBridge && typeof window.AndroidBridge.saveBase64File === 'function') {
      const b64 = btoa(unescape(encodeURIComponent(csvContent)));
      window.AndroidBridge.saveBase64File(b64, filename, 'text/csv');
      return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  window.REPORT_PRINT = {
    BULAN_ID,
    formatTglIndo,
    formatHariTgl,
    buildSessionReportHtml,
    buildMonthlyReportHtml,
    triggerPrint,
    downloadCsv
  };
})();
