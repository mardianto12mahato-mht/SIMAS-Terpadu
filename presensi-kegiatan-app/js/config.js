/**
 * Presensi Kegiatan Online — Konfigurasi Koneksi Backend SIMAS Terpadu
 * HANYA menyimpan URL Web App Google Apps Script (/exec). DILARANG menaruh sandi/rahasia di sini.
 */
window.PRESENSI_CONFIG = {
  APP_NAME: 'Presensi Kegiatan Online',
  APP_SUBTITLE: 'Terintegrasi SIMAS Terpadu',
  APP_VERSION: '1.0.0',
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycby-hwU0_h9pGauMwb-dUs3-GydcTDF_R5weXpaE5s28LFclEtDT0PqVlLWp8uXBBmMF/exec',
  FACE_API_CDN: [
    'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.js',
    'https://unpkg.com/@vladmandic/face-api@1.7.15/dist/face-api.js'
  ],
  FACE_MODEL_URLS: [
    'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model/',
    'https://unpkg.com/@vladmandic/face-api@1.7.15/model/'
  ]
};
