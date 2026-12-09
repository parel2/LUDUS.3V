// LUDUS — Rencana login siswa (Tahap 4, SPEC bagian 5). Modul MURNI: tanpa
// Firebase, tanpa DOM, tanpa localStorage, sehingga bisa diuji di Node.
//
// Aturan: server ditentukan oleh dua karakter terakhir password (kode server),
// BUKAN oleh server yang tersimpan di perangkat. Maksimal DUA percobaan:
//   1. server sesuai kode, bila kode valid. Kode "01" memakai config server 1
//      yang ada di dalam kode (sumber "builtin"); kode lain diambil dari master
//      (sumber "master").
//   2. server 1 sebagai cadangan (siswa lama tanpa akhiran), selalu dari config
//      di dalam kode, tidak pernah dari master. Dihilangkan bila percobaan 1
//      sudah server 1.
import { splitServerCode } from "./student-suffix.js";

export const FALLBACK_SERVER_CODE = "01";

export const STUDENT_MESSAGES = {
  NOMATCH:
    "Periksa kembali password, termasuk 2 angka terakhir. " +
    "Jika nama dan kelas sudah benar tetapi belum punya akun, minta gurumu mendaftarkanmu.",
  NETWORK: "Gagal masuk. Periksa koneksi internet lalu coba lagi.",
  CONFIG:
    "Server untuk akunmu belum bisa dipakai karena pengaturannya bermasalah. Hubungi gurumu atau admin.",
  DENIED: "Akses ke data akun ditolak oleh server. Hubungi gurumu atau admin.",
  UNEXPECTED:
    "Terjadi kesalahan pada aplikasi, bukan karena koneksi. Muat ulang halaman lalu coba lagi; bila tetap gagal, hubungi gurumu atau admin.",
  STORAGE:
    "Gagal menyimpan pengaturan di perangkat ini (penyimpanan browser penuh atau dimatikan, mis. mode privat). Periksa pengaturan browser lalu coba lagi.",
};

/**
 * Password -> urutan percobaan (maksimal 2). Tiap langkah:
 *   { code, source: "builtin" | "master", role: "primary" | "fallback" }
 */
export function buildStudentLoginPlan(password) {
  const split = splitServerCode(password);
  const plan = [];
  if (split) {
    plan.push({
      code: split.code,
      source: split.code === FALLBACK_SERVER_CODE ? "builtin" : "master",
      role: "primary",
    });
  }
  if (!split || split.code !== FALLBACK_SERVER_CODE) {
    plan.push({ code: FALLBACK_SERVER_CODE, source: "builtin", role: "fallback" });
  }
  return plan;
}

/** Dokumen servers/{kode} dari master: "ok" hanya bila aktif === true dan ada config. */
export function classifyServerDoc(srv) {
  if (
    srv &&
    typeof srv === "object" &&
    srv.aktif === true &&
    srv.config &&
    typeof srv.config === "object"
  ) {
    return "ok";
  }
  return "unusable";
}

/**
 * Dari mana config percobaan 1 (kode selain 01) diambil.
 * masterState: "ok" (dokumen aktif + config) | "unreachable" | "unusable"
 *   (tidak ada / nonaktif / tanpa config) | "denied".
 * stored: server aktif tersimpan di perangkat ({ serverId, config }) atau null.
 * Hasil: "master" | "stored" | "skip".
 * "stored" HANYA bila master tidak terjangkau DAN serverId tersimpan sama dengan
 * kode dari akhiran password; server tersimpan tidak pernah menentukan pilihan.
 */
export function choosePrimarySource({ code, masterState, stored }) {
  if (masterState === "ok") return "master";
  if (
    masterState === "unreachable" &&
    stored &&
    String(stored.serverId) === String(code) &&
    stored.config
  ) {
    return "stored";
  }
  return "skip";
}

/** Pembeda galat Firebase (bukan err.name === "TypeError"). */
export function classifyFirebaseError(err, online = true) {
  const code = err && err.code;
  if (
    code === "unavailable" ||
    code === "deadline-exceeded" ||
    code === "auth/network-request-failed" ||
    online === false
  ) {
    return "network";
  }
  if (code === "permission-denied") return "denied";
  return "unexpected";
}

/**
 * Hasil kueri siswa yang tidak menemukan kecocokan: "network" atau "nomatch".
 * fromCache true berarti hasil dilayani dari cache lokal, bukan dari server.
 * Saat online, kueri pertama dilayani server (fromCache false), jadi fromCache
 * true dengan nol kecocokan berarti server tidak terjangkau (sinyal ada tetapi
 * tidak tembus): itu gangguan jaringan, bukan "password salah". Syarat online
 * sengaja tidak dipakai; navigator.onLine bisa true padahal koneksi tidak tembus.
 * Perilaku SDK ini berasal dari pengetahuan umum dan belum diuji di browser.
 */
export function classifyNoMatch({ fromCache } = {}) {
  return fromCache === true ? "network" : "nomatch";
}

/**
 * Ringkasan hasil percobaan untuk pesan akhir (bila tidak ada yang cocok).
 * Hasil tiap percobaan: "nomatch" | "skipped" | "network" | "config" |
 * "denied" | "unexpected". Galat menang atas "nomatch" karena kita tidak bisa
 * memastikan password salah bila server yang benar tidak bisa diperiksa.
 */
export function failureMessage(outcomes) {
  const has = (x) => outcomes.includes(x);
  if (has("network")) return STUDENT_MESSAGES.NETWORK;
  if (has("denied")) return STUDENT_MESSAGES.DENIED;
  if (has("config")) return STUDENT_MESSAGES.CONFIG;
  if (has("unexpected")) return STUDENT_MESSAGES.UNEXPECTED;
  return STUDENT_MESSAGES.NOMATCH;
}
