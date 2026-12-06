// LUDUS — Placeholder panel admin (Tahap 2). Isi panel dikerjakan di Tahap 3.
//
// Halaman ini hanya untuk MODE_MULTI. Di mode lama langsung kembali ke login
// dan tidak memuat Firebase Auth sama sekali.
//
// Penanda sesi admin (sessionStorage) hanyalah petunjuk UI; yang menentukan
// akses nyata adalah sesi Firebase Auth di project master dan Rules master.
import { MODE_MULTI } from "./app-mode.js";

const ADMIN_SESSION_KEY = "ludus.adminSession";

function goLogin() {
  window.location.href = "index.html";
}

function hasAdminMarker() {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return !!parsed && parsed.role === "admin";
  } catch (e) {
    return false;
  }
}

// Logout admin: keluar dari Firebase Auth (master), hapus penanda sesi, kembali
// ke halaman login. Penanda dihapus walau signOut gagal.
window.adminLogout = async function () {
  try {
    const master = await import("./master-connection.js");
    await master.signOutAdmin();
  } catch (e) {
    console.warn("Gagal keluar dari Firebase Auth:", e);
  }
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  goLogin();
};

async function init() {
  const master = await import("./master-connection.js");
  master.onAdminAuthChanged((user) => {
    if (!user) {
      // Tidak ada sesi Auth (kedaluwarsa / tab baru): bersihkan penanda.
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      goLogin();
      return;
    }
    document.getElementById("adminStatus").textContent = "Masuk sebagai admin.";
  });
}

if (!MODE_MULTI || !hasAdminMarker()) {
  goLogin();
} else {
  init().catch((e) => {
    console.error("Gagal memuat sesi admin:", e);
    document.getElementById("adminStatus").textContent =
      "Gagal memeriksa sesi. Periksa koneksi internet lalu muat ulang.";
  });
}
