// LUDUS — Konfigurasi "server 1" (database Firebase lama).
//
// Server 1 = database lama yang dipakai siswa sungguhan dan TIDAK BOLEH
// berubah. Nilai di bawah dipindahkan apa adanya dari firebase-config.js
// (tidak diubah sama sekali). Config ini sengaja tetap ada di dalam kode
// (bukan dari master) karena dipakai juga sebagai jalur cadangan login siswa
// lama (lihat docs/SPEC.md bagian 5).
//
// Catatan: ini config klien Firebase (bukan rahasia server); keamanan data
// ditegakkan oleh Firestore Rules, bukan oleh kerahasiaan nilai ini.
export const SERVER1_ID = "01";

export const server1Config = {
  apiKey: "AIzaSyD5irtLsfYyqcyh12HZzzTiNhUWuqGleoI",
  authDomain: "asek-60b15.firebaseapp.com",
  projectId: "asek-60b15",
  storageBucket: "asek-60b15.firebasestorage.app",
  messagingSenderId: "302731234397",
  appId: "1:302731234397:web:980e72e3448a7ba83151b4",
};
