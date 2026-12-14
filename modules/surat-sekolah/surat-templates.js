/**
 * SIMAS Terpadu — Mesin & Penyimpanan Template Surat Sekolah v2.0
 * Sumber kebenaran tunggal untuk "Kelola Template" & "Buat Surat" (localStorage).
 */
(function () {
  const STORAGE_KEY = 'simas_surat_templates_v1';

  const CATEGORIES = ['Kesiswaan', 'PTK', 'Kurikulum', 'Umum', 'Keuangan'];

  const VARIABLES = [
    { token: '{SEKOLAH}', label: 'Nama Sekolah' },
    { token: '{NAMA}', label: 'Nama Siswa/PTK' },
    { token: '{NISN}', label: 'NISN / NIP' },
    { token: '{KELAS}', label: 'Kelas / Jabatan' },
    { token: '{TTL}', label: 'Tempat, Tgl Lahir' },
    { token: '{ORTU}', label: 'Orang Tua / Gol.' },
    { token: '{TUJUAN}', label: 'Keperluan / Tujuan' },
    { token: '{TANGGAL}', label: 'Tanggal Surat' },
    { token: '{KEPSEK}', label: 'Nama Kepsek' },
    { token: '{TAHUN}', label: 'Tahun' }
  ];

  const DEFAULT_TEMPLATES = [
    {
      id: 'sk-siswa',
      cat: 'Kesiswaan',
      code: '400.3.5',
      mode: 'siswa',
      name: 'Surat Keterangan Siswa Aktif',
      judul: 'SURAT KETERANGAN SISWA AKTIF',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Yang bertanda tangan di bawah ini, Kepala {SEKOLAH}, menerangkan dengan sesungguhnya bahwa:',
      isi: 'Adalah benar peserta didik aktif terdaftar pada {SEKOLAH}. Surat keterangan ini diberikan untuk keperluan {TUJUAN}.',
      penutup: 'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'sk-pindah',
      cat: 'Kesiswaan',
      code: '400.3.5.4',
      mode: 'siswa',
      name: 'Surat Keterangan Pindah Sekolah (Mutasi)',
      judul: 'SURAT KETERANGAN PINDAH SEKOLAH',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Yang bertanda tangan di bawah ini, Kepala {SEKOLAH}, menerangkan permohonan mutasi peserta didik:',
      isi: 'Telah mengajukan pindah sekolah dari {SEKOLAH} dengan keterangan/tujuan: {TUJUAN}. Data Dapodik telah disiapkan untuk proses mutasi peserta didik.',
      penutup: 'Demikian surat keterangan pindah sekolah ini dibuat agar dapat dipergunakan sebagaimana mestinya.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'sk-kelakuan-baik',
      cat: 'Kesiswaan',
      code: '400.3.5.3',
      mode: 'siswa',
      name: 'Surat Keterangan Berkelakuan Baik',
      judul: 'SURAT KETERANGAN BERKELAKUAN BAIK',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Yang bertanda tangan di bawah ini, Kepala {SEKOLAH}, menerangkan dengan sebenarnya bahwa peserta didik:',
      isi: 'Selama menjadi peserta didik di {SEKOLAH}, yang bersangkutan berkelakuan baik, menaati tata tertib sekolah, dan tidak pernah terlibat pelanggaran disiplin. Surat ini dibuat untuk keperluan {TUJUAN}.',
      penutup: 'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'dispensasi',
      cat: 'Kesiswaan',
      code: '400.3.5.1',
      mode: 'siswa',
      name: 'Surat Izin Dispensasi Kegiatan Siswa',
      judul: 'SURAT IZIN DISPENSASI',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Kepala {SEKOLAH} dengan ini memberikan izin dispensasi kepada peserta didik:',
      isi: 'Untuk mengikuti kegiatan sesuai keperluan: {TUJUAN}. Dimohon kepada Bapak/Ibu guru mata pelajaran untuk memberikan izin dispensasi.',
      penutup: 'Demikian surat izin dispensasi ini dibuat untuk dapat dilaksanakan dengan penuh tanggung jawab.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'panggilan-ortu',
      cat: 'Kesiswaan',
      code: '400.3.5.2',
      mode: 'siswa',
      name: 'Surat Panggilan Orang Tua / Wali Murid',
      judul: 'SURAT PANGGILAN ORANG TUA / WALI',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Dengan hormat, kami mengharap kehadiran Orang Tua/Wali dari peserta didik {SEKOLAH} berikut ini:',
      isi: 'Untuk hadir ke sekolah guna membahas hal terkait: {TUJUAN}. Kehadiran Bapak/Ibu sangat kami harapkan demi kemajuan putra-putri kita.',
      penutup: 'Atas perhatian dan kerja sama Bapak/Ibu Orang Tua/Wali murid, kami ucapkan terima kasih.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'surat-tugas',
      cat: 'PTK',
      code: '800.1.11',
      mode: 'guru',
      name: 'Surat Tugas Guru / PTK',
      judul: 'SURAT TUGAS',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Kepala {SEKOLAH} dengan ini menugaskan kepada Pendidik / Tenaga Kependidikan di bawah ini:',
      isi: 'Untuk melaksanakan tugas kedinasan dengan agenda/tujuan: {TUJUAN}. Setelah melaksanakan tugas agar menyampaikan laporan hasil kegiatan kepada Kepala Sekolah.',
      penutup: 'Demikian surat tugas ini dibuat untuk dilaksanakan dengan sebaik-baiknya dan penuh tanggung jawab.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'skmt',
      cat: 'PTK',
      code: '800.1.3',
      mode: 'guru',
      name: 'Surat Keterangan Aktif Mengajar (SKMT)',
      judul: 'SURAT KETERANGAN MELAKSANAKAN TUGAS',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Yang bertanda tangan di bawah ini, Kepala {SEKOLAH}, menerangkan bahwa Pendidik / PTK berikut:',
      isi: 'Benar-benar aktif melaksanakan tugas mengajar dan administrasi pembelajaran di {SEKOLAH} untuk keperluan: {TUJUAN}.',
      penutup: 'Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'rekom-guru',
      cat: 'PTK',
      code: '800.1.4',
      mode: 'guru',
      name: 'Surat Rekomendasi Guru / PPG / KKG',
      judul: 'SURAT REKOMENDASI',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Kepala {SEKOLAH} dengan ini memberikan rekomendasi kepada Pendidik / Tenaga Kependidikan:',
      isi: 'Yang bersangkutan berkelakuan baik, berdedikasi tinggi, dan direkomendasikan untuk keperluan: {TUJUAN}.',
      penutup: 'Demikian surat rekomendasi ini diberikan untuk dapat dipergunakan sebagaimana mestinya.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'sk-pembagian',
      cat: 'Kurikulum',
      code: '400.3.7',
      mode: 'guru',
      name: 'SK Pembagian Tugas Mengajar & Wali Kelas',
      judul: 'SURAT KEPUTUSAN PEMBAGIAN TUGAS',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Kepala {SEKOLAH} menetapkan penugasan pelaksanaan pembelajaran & wali kelas kepada:',
      isi: 'Ditetapkan melaksanakan tugas pokok mengajar dan bimbingan sesuai ketentuan kurikulum untuk keperluan: {TUJUAN}.',
      penutup: 'Keputusan ini berlaku sejak tanggal ditetapkan dan apabila terdapat kekeliruan akan diperbaiki sebagaimana mestinya.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'undangan-rapat',
      cat: 'Umum',
      code: '005',
      mode: 'guru',
      name: 'Surat Undangan Rapat Sekolah / Komite',
      judul: 'SURAT UNDANGAN RAPAT',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Dengan hormat, kami mengundang Bapak/Ibu untuk menghadiri rapat di {SEKOLAH} dengan koordinator/penanggung jawab:',
      isi: 'Adapun agenda rapat yang akan dibahas adalah: {TUJUAN}. Mengingat pentingnya acara ini, dimohon hadir tepat pada waktunya.',
      penutup: 'Demikian undangan ini kami sampaikan. Atas kehadiran Bapak/Ibu kami ucapkan terima kasih.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'pemberitahuan',
      cat: 'Umum',
      code: '400.3.1',
      mode: 'umum',
      name: 'Surat Pemberitahuan / Edaran Sekolah',
      judul: 'SURAT PEMBERITAHUAN',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: false,
      pembuka: 'Dengan hormat, melalui surat ini {SEKOLAH} menyampaikan pemberitahuan resmi kepada Bapak/Ibu Orang Tua/Wali Murid dan seluruh warga sekolah.',
      isi: 'Sehubungan dengan kegiatan sekolah terkait: {TUJUAN}, bersama ini kami sampaikan informasi resmi tersebut untuk menjadi perhatian dan pedoman bersama.',
      penutup: 'Demikian pemberitahuan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    },
    {
      id: 'pengantar-bosp',
      cat: 'Keuangan',
      code: '900.1.15',
      mode: 'guru',
      name: 'Surat Pengantar Laporan / LPJ Dana BOSP',
      judul: 'SURAT PENGANTAR LAPORAN BOSP',
      formatNomor: '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}',
      tampilTabel: true,
      pembuka: 'Dengan hormat, bersama ini Kepala {SEKOLAH} menyampaikan berkas pertanggungjawaban pengelolaan Dana BOSP melalui petugas:',
      isi: 'Berkas yang diserahkan meliputi dokumen pertanggungjawaban: {TUJUAN}. Seluruh dokumen telah diverifikasi sesuai ketentuan Juknis BOSP yang berlaku.',
      penutup: 'Demikian surat pengantar ini disampaikan untuk dapat diterima dan diproses sebagaimana mestinya. Terima kasih.',
      penandatangan: 'Kepala Sekolah',
      status: 'Aktif'
    }
  ];

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function normalizeItem(t) {
    return {
      id: String((t && t.id) || ('tpl-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6))).trim(),
      cat: CATEGORIES.includes(t && t.cat) ? t.cat : 'Umum',
      code: String((t && t.code) || '400.3').trim(),
      mode: ['siswa', 'guru', 'umum'].includes(t && t.mode) ? t.mode : 'siswa',
      name: String((t && t.name) || 'Template Surat Baru').trim(),
      judul: String((t && t.judul) || String((t && t.name) || 'SURAT RESMI SEKOLAH').toUpperCase()).trim(),
      formatNomor: String((t && t.formatNomor) || '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}').trim(),
      tampilTabel: t && typeof t.tampilTabel === 'boolean' ? t.tampilTabel : true,
      pembuka: String((t && t.pembuka) || '').trim(),
      isi: String((t && t.isi) || '').trim(),
      penutup: String((t && t.penutup) || '').trim(),
      penandatangan: String((t && t.penandatangan) || 'Kepala Sekolah').trim() || 'Kepala Sekolah',
      status: (t && t.status === 'Nonaktif') ? 'Nonaktif' : 'Aktif'
    };
  }

  function loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.map(normalizeItem);
        }
      }
    } catch { /* ignore */ }
    return clone(DEFAULT_TEMPLATES);
  }

  function saveAll(list) {
    const clean = (Array.isArray(list) ? list : []).map(normalizeItem);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch { /* ignore */ }
    return clean;
  }

  function loadActive() {
    const all = loadAll();
    const act = all.filter((t) => t.status !== 'Nonaktif');
    return act.length ? act : all;
  }

  function upsert(item) {
    const clean = normalizeItem(item);
    const list = loadAll();
    const idx = list.findIndex((t) => t.id === clean.id);
    if (idx >= 0) list[idx] = clean;
    else list.unshift(clean);
    saveAll(list);
    return clean;
  }

  function remove(id) {
    const list = loadAll().filter((t) => t.id !== id);
    saveAll(list);
    return list;
  }

  function duplicate(id) {
    const list = loadAll();
    const src = list.find((t) => t.id === id);
    if (!src) return null;
    const copy = normalizeItem(Object.assign({}, src, {
      id: 'tpl-' + Date.now(),
      name: src.name + ' (Salinan)',
      status: 'Aktif'
    }));
    const idx = list.findIndex((t) => t.id === id);
    list.splice(idx + 1, 0, copy);
    saveAll(list);
    return copy;
  }

  function toggleStatus(id) {
    const list = loadAll();
    const found = list.find((t) => t.id === id);
    if (!found) return null;
    found.status = found.status === 'Nonaktif' ? 'Aktif' : 'Nonaktif';
    saveAll(list);
    return found;
  }

  function resetDefaults() {
    const fresh = clone(DEFAULT_TEMPLATES);
    saveAll(fresh);
    return fresh;
  }

  function formatNomor(tpl, meta, seqNo) {
    const now = new Date();
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const pattern = (tpl && tpl.formatNomor) || '{KODE}/{NO}/{SINGKATAN}/{BLN_RM}/{THN}';
    const map = {
      '{KODE}': (tpl && tpl.code) || '400.3',
      '{NO}': String(seqNo || '001').padStart(3, '0'),
      '{SINGKATAN}': (meta && meta.singkatan) || 'SEKOLAH',
      '{BLN}': String(now.getMonth() + 1).padStart(2, '0'),
      '{BLN_RM}': romans[now.getMonth()] || 'XII',
      '{THN}': (meta && meta.tahun) || String(now.getFullYear())
    };
    let out = pattern;
    Object.keys(map).forEach((k) => { out = out.split(k).join(map[k]); });
    return out;
  }

  function interpolate(text, vars) {
    let out = String(text || '');
    const v = vars || {};
    const map = {
      '{SEKOLAH}': v.sekolah || 'Satuan Pendidikan',
      '{NAMA}': v.nama || '-',
      '{NISN}': v.nisn || '-',
      '{KELAS}': v.kelas || '-',
      '{TTL}': v.ttl || '-',
      '{ORTU}': v.ortu || '-',
      '{TUJUAN}': v.tujuan || '-',
      '{TANGGAL}': v.tanggal || '-',
      '{KEPSEK}': v.kepsek || '( Nama Kepala Sekolah )',
      '{TAHUN}': v.tahun || String(new Date().getFullYear())
    };
    Object.keys(map).forEach((k) => { out = out.split(k).join(map[k]); });
    return out;
  }

  window.SIMAS_SURAT_TEMPLATES = {
    STORAGE_KEY,
    CATEGORIES,
    VARIABLES,
    DEFAULT_TEMPLATES: clone(DEFAULT_TEMPLATES),
    loadAll,
    loadActive,
    saveAll,
    upsert,
    remove,
    duplicate,
    toggleStatus,
    resetDefaults,
    formatNomor,
    interpolate
  };
})();
