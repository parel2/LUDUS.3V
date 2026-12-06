import {
  initializeApp,
  getApps,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  enableIndexedDbPersistence,
  collection,
  query,
  where,
  getDocs,
  getDocsFromServer,
  getDoc,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  arrayUnion,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { MODE_MULTI } from "./app-mode.js";
import { server1Config, SERVER1_ID } from "./server-1-config.js";
import { masterConfig, MASTER_PROJECT_ID } from "./master-config.js";

// ============================================================================
// MODUL KONEKSI FIREBASE — satu-satunya tempat inisialisasi & akses Firestore
// untuk database DATA (server).
//
// File lain tetap mengimpor `db`, `collection`, `query`, dst. dari modul ini
// (path "./firebase-config.js" sengaja tidak diganti). `db` adalah LIVE BINDING:
// kalau useServer() dipanggil, semua file yang mengimpor `db` langsung melihat
// nilai baru.
//
// MODE_MULTI = false (bawaan)  -> selalu server 1; localStorage tidak dibaca
//                                 maupun ditulis; perilaku sama dengan sebelumnya.
// MODE_MULTI = true            -> saat dimuat, config server aktif dibaca
//                                 SINKRON dari localStorage (disimpan setelah
//                                 login). Jika kosong/tidak valid -> server 1.
//
// PENJAGA MASTER (Tahap 2): database master (project "ludus-3cc32") hanya
// boleh diakses lewat master-connection.js. useServer() dan saveActiveServer()
// MELEMPAR error bila diberi config master, dan server aktif tersimpan yang
// menunjuk ke master ditolak (dihapus, lalu kembali ke server 1).
//
// PENTING: useServer() harus dipanggil SEBELUM membuat referensi (doc/collection)
// atau listener (onSnapshot). Referensi/listener yang sudah dibuat tetap menempel
// ke database lama (lihat docs/HANDOFF.md).
// ============================================================================

const ACTIVE_SERVER_KEY = "ludus.activeServer";
const CONFIG_KEYS = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId",
];

function isValidConfig(c) {
  return (
    !!c &&
    typeof c === "object" &&
    typeof c.apiKey === "string" && c.apiKey !== "" &&
    typeof c.projectId === "string" && c.projectId !== "" &&
    typeof c.appId === "string" && c.appId !== ""
  );
}

// True bila config menunjuk ke project master (projectId atau appId master).
function isMasterConfig(c) {
  if (!c || typeof c !== "object") return false;
  const pid = String(c.projectId == null ? "" : c.projectId).trim().toLowerCase();
  const aid = String(c.appId == null ? "" : c.appId).trim();
  return pid === MASTER_PROJECT_ID || aid === masterConfig.appId;
}

// Penjaga master: master tidak pernah boleh menjadi server data.
function assertNotMaster(c) {
  if (isMasterConfig(c)) {
    throw new Error(
      "Ditolak: database master tidak boleh dipakai sebagai server data."
    );
  }
}

// Hanya field config Firebase yang dikenal yang diteruskan ke initializeApp.
function pickConfig(c) {
  const out = {};
  CONFIG_KEYS.forEach((k) => {
    if (typeof c[k] === "string" && c[k] !== "") out[k] = c[k];
  });
  return out;
}

// Server 1 memakai app "[DEFAULT]" persis seperti sebelumnya, supaya cache
// offline IndexedDB (dan tulisan tertunda) perangkat siswa yang ada tetap
// terbaca. Server lain memakai app bernama sendiri.
function getOrCreateApp(config) {
  assertNotMaster(config);
  const isDefault = config.projectId === server1Config.projectId;
  const name = isDefault ? "[DEFAULT]" : "server-" + config.projectId;
  const existing = getApps().find((a) => a.name === name);
  if (existing) return existing;
  return isDefault ? initializeApp(config) : initializeApp(config, name);
}

const persistenceDone = new WeakSet();
function setupPersistence(database) {
  if (persistenceDone.has(database)) return;
  persistenceDone.add(database);
  try {
    enableIndexedDbPersistence(database).catch((err) => {
      if (err.code !== "failed-precondition" && err.code !== "unimplemented") {
        console.warn("Persistence error:", err);
      }
    });
  } catch (e) {
    console.warn("Persistence init error:", e);
  }
}

let db;
let activeConfig = null;
let activeServerId = null;

/**
 * Menyambung ke server (database data) tertentu dan memperbarui live binding `db`.
 * Melempar error bila config tidak valid atau menunjuk ke master.
 * @param {object} config  config Firebase server itu
 * @param {string} [serverId]  kode server 2 digit; bila kosong dan config = server 1 -> "01"
 * @returns database Firestore yang aktif
 */
export function useServer(config, serverId = null) {
  assertNotMaster(config);
  if (!isValidConfig(config)) {
    throw new Error("Konfigurasi server tidak valid.");
  }
  const clean = pickConfig(config);
  const app = getOrCreateApp(clean);
  const next = getFirestore(app);
  setupPersistence(next);
  db = next;
  activeConfig = clean;
  activeServerId =
    serverId != null
      ? String(serverId)
      : clean.projectId === server1Config.projectId
        ? SERVER1_ID
        : null;
  return db;
}

export function getActiveServerId() {
  return activeServerId;
}

export function getActiveConfig() {
  return activeConfig ? { ...activeConfig } : null;
}

// ---- Penyimpanan server aktif (hanya MODE_MULTI) ---------------------------
// Dipanggil oleh alur login (Tahap 2 dan 4) setelah server ditentukan, supaya
// halaman lain (siswa, guru, kuis) yang dimuat ulang bisa menyambung SINKRON
// tanpa menunggu master dan tetap bisa dipakai saat offline.

export function saveActiveServer(serverId, config) {
  if (!MODE_MULTI) return false;
  assertNotMaster(config);
  if (!/^\d{2}$/.test(String(serverId)) || !isValidConfig(config)) return false;
  try {
    localStorage.setItem(
      ACTIVE_SERVER_KEY,
      JSON.stringify({
        serverId: String(serverId),
        config: pickConfig(config),
        savedAt: Date.now(),
      })
    );
    return true;
  } catch (e) {
    console.warn("Gagal menyimpan server aktif:", e);
    return false;
  }
}

export function clearActiveServer() {
  if (!MODE_MULTI) return;
  try {
    localStorage.removeItem(ACTIVE_SERVER_KEY);
  } catch (e) {
    console.warn("Gagal menghapus server aktif:", e);
  }
}

function readStoredServer() {
  if (!MODE_MULTI) return null;
  try {
    const raw = localStorage.getItem(ACTIVE_SERVER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      /^\d{2}$/.test(String(parsed.serverId)) &&
      isValidConfig(parsed.config)
    ) {
      return parsed;
    }
  } catch (e) {
    console.warn("Server aktif tersimpan tidak valid, diabaikan:", e);
  }
  return null;
}

/** Server aktif tersimpan (tervalidasi bentuknya), atau null. Hanya MODE_MULTI. */
export function getStoredServer() {
  return readStoredServer();
}

// ---- Inisialisasi saat modul dimuat (sinkron) ------------------------------
// Server aktif tersimpan yang ditolak (mis. menunjuk ke master) dihapus dan
// aplikasi kembali ke server 1, supaya halaman tidak mati.
let initialized = false;
const stored = readStoredServer();
if (stored) {
  try {
    useServer(stored.config, stored.serverId);
    initialized = true;
  } catch (e) {
    console.error("Server aktif tersimpan ditolak, kembali ke server 1:", e);
    clearActiveServer();
  }
}
if (!initialized) {
  useServer(server1Config, SERVER1_ID);
}

// Alat bantu uji manual, hanya di `npm run dev` dengan MODE_MULTI aktif
// (tidak ikut build produksi).
if (import.meta.env.DEV && MODE_MULTI) {
  window.__ludusConn = {
    useServer,
    saveActiveServer,
    clearActiveServer,
    getActiveServerId,
    getActiveConfig,
  };
}

export {
  db,
  collection,
  query,
  where,
  getDocs,
  getDocsFromServer,
  getDoc,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  arrayUnion,
};
