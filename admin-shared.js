// LUDUS — Keadaan bersama panel admin (Tahap 3B): koneksi master, daftar server,
// dan koneksi SATU server data pada satu waktu.
//
// PANEL TIDAK PERNAH memanggil saveActiveServer dan tidak menyentuh
// localStorage ludus.activeServer / ludus.teacherCache. Menyambung ke server
// data lewat useServer() hanya untuk sesi panel ini (di memori).
//
// Berpindah server (HANDOFF Risiko #7): referensi dan listener menempel pada
// `db` saat dibuat, jadi berpindah dilakukan dengan MEMUAT ULANG halaman. Pilihan
// disimpan sementara di sessionStorage (hanya kode 2 digit, kunci
// ludus.adminDataServer) dan dipakai untuk menyambung ulang setelah reload.
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { isServerCode } from "./student-suffix.js";

const PENDING_KEY = "ludus.adminDataServer";

let master = null;
let mdb = null;
let servers = [];
let conn = null; // { code, nama, config, fc }

export function initShared(masterModule) {
  master = masterModule;
  mdb = master.getMasterDb();
}

export const getMdb = () => mdb;
export const getServers = () => servers;

/** Membaca seluruh koleksi servers (list: hanya diizinkan untuk admin). */
export async function loadServers() {
  const snap = await getDocs(collection(mdb, "servers"));
  const out = [];
  snap.forEach((d) => out.push({ code: d.id, data: d.data() }));
  out.sort((a, b) => a.code.localeCompare(b.code));
  servers = out;
  return servers;
}

function hasConfig(s) {
  const c = s && s.data && s.data.config;
  return !!c && typeof c.apiKey === "string" && typeof c.projectId === "string" && typeof c.appId === "string";
}

/** Server yang boleh dipilih: kode sah, aktif === true, config lengkap. */
export function activeServers() {
  return servers.filter((s) => isServerCode(s.code) && s.data.aktif === true && hasConfig(s));
}

/** Ringkasan untuk validasi guru: [{code, aktif, hasConfig}]. */
export function serverSummaries() {
  return servers.map((s) => ({ code: s.code, aktif: s.data.aktif === true, hasConfig: hasConfig(s) }));
}

export const getConnection = () => conn;

export function getPendingServerCode() {
  try {
    return sessionStorage.getItem(PENDING_KEY);
  } catch (e) {
    return null;
  }
}

export function clearPendingServer() {
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch (e) {
    /* abaikan */
  }
}

/**
 * Menyambung ke server data. Hasil: "connected" | "already" | "reload".
 * Bila sudah tersambung ke server LAIN, halaman dimuat ulang (hasil "reload")
 * supaya koneksi dan listener server sebelumnya hilang.
 */
export async function connectDataServer(code) {
  const s = servers.find((x) => x.code === code);
  if (!s || s.data.aktif !== true || !hasConfig(s)) {
    throw new Error("Server tidak ditemukan, tidak aktif, atau config belum lengkap.");
  }
  if (conn && conn.code !== code) {
    try {
      sessionStorage.setItem(PENDING_KEY, code);
    } catch (e) {
      /* abaikan */
    }
    window.location.reload();
    return "reload";
  }
  if (conn) return "already";
  const fc = await import("./firebase-config.js");
  fc.useServer(s.data.config, code); // menolak config master
  conn = { code, nama: s.data.nama || code, config: s.data.config, fc };
  try {
    sessionStorage.setItem(PENDING_KEY, code);
  } catch (e) {
    /* abaikan */
  }
  return "connected";
}
