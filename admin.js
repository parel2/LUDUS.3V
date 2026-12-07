// LUDUS — Gerbang panel admin (Tahap 3B).
//
// Halaman ini hanya untuk MODE_MULTI. Di mode lama langsung kembali ke login
// dan tidak memuat Firebase sama sekali (semua modul Firebase dimuat lewat
// import() dinamis setelah pemeriksaan).
//
// Akses nyata ditentukan oleh sesi Firebase Auth di project master (diperiksa
// langsung dari Auth, bukan dari penanda sessionStorage) dan Rules master;
// penanda sessionStorage hanya petunjuk UI.
//
// Sesi Auth admin (Risiko #25):
//  - tombol Keluar: signOut Auth + hapus penanda;
//  - batas waktu tidak aktif IDLE_LIMIT_MS (15 menit tanpa sentuhan/ketikan/
//    gulir): signOut otomatis, panel diganti pesan "sesi berakhir";
//  - sesi Auth memakai persistensi sesi TAB, jadi hilang saat tab ditutup;
//  - Kembali ke halaman login tanpa Keluar ditangani login.js;
//  - reload halaman TIDAK mengeluarkan admin (tidak ada signOut pada
//    pagehide/beforeunload).
import { MODE_MULTI } from "./app-mode.js";

const ADMIN_SESSION_KEY = "ludus.adminSession";
const ADMIN_DATA_SERVER_KEY = "ludus.adminDataServer";
const IDLE_LIMIT_MS = 15 * 60 * 1000;

let master = null;
let ended = false;

function goLogin() {
  window.location.href = "index.html";
}

function clearMarkers() {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    sessionStorage.removeItem(ADMIN_DATA_SERVER_KEY);
  } catch (e) {
    /* abaikan */
  }
}

function setStatus(text) {
  const el = document.getElementById("adminStatus");
  if (el) {
    el.textContent = text;
    el.style.display = text ? "" : "none";
  }
}

function showEndedOverlay(message) {
  const app = document.getElementById("adminApp");
  if (app) app.style.display = "none";
  setStatus("");
  const ov = document.createElement("div");
  ov.className = "adm-modal";
  const card = document.createElement("div");
  card.className = "adm-modal-card";
  const h = document.createElement("h3");
  h.textContent = "Sesi admin berakhir";
  const p = document.createElement("p");
  p.textContent = message;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn-primary adm-btn";
  b.textContent = "Ke halaman masuk";
  b.addEventListener("click", goLogin);
  card.append(h, p, b);
  ov.appendChild(card);
  document.body.appendChild(ov);
}

// reason: "logout" | "idle" | "lost"
async function endSession(reason) {
  if (ended) return;
  ended = true;
  try {
    if (master) await master.signOutAdmin();
  } catch (e) {
    console.warn("Gagal keluar dari Firebase Auth:", e);
  }
  clearMarkers();
  if (reason === "logout") return goLogin();
  showEndedOverlay(
    reason === "idle"
      ? "Anda sudah 15 menit tidak melakukan apa pun, jadi sesi ditutup demi keamanan. Masuk lagi untuk melanjutkan."
      : "Sesi login admin tidak ditemukan lagi. Masuk lagi untuk melanjutkan."
  );
}

function startIdleWatch() {
  let last = Date.now();
  const touch = () => {
    last = Date.now();
  };
  ["pointerdown", "keydown", "touchstart", "scroll", "input"].forEach((ev) =>
    window.addEventListener(ev, touch, { passive: true, capture: true })
  );
  const check = () => {
    if (Date.now() - last > IDLE_LIMIT_MS) endSession("idle");
  };
  setInterval(check, 15000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") check();
  });
}

function firstAuthState() {
  return new Promise((resolve) => {
    let done = false;
    let unsub = null;
    unsub = master.onAdminAuthChanged((user) => {
      if (done) return;
      done = true;
      if (unsub) unsub();
      resolve(user);
    });
    if (done && unsub) unsub();
  });
}

async function boot() {
  master = await import("./master-connection.js");
  const user = await firstAuthState();
  if (!master.isAdminUser(user)) {
    clearMarkers();
    if (user) {
      try {
        await master.signOutAdmin();
      } catch (e) {
        /* abaikan */
      }
    }
    goLogin();
    return;
  }
  try {
    if (!sessionStorage.getItem(ADMIN_SESSION_KEY)) {
      sessionStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({ role: "admin", at: Date.now() })
      );
    }
  } catch (e) {
    /* abaikan */
  }

  // Sesi Auth hilang di tengah jalan (mis. keluar dari tab lain).
  master.onAdminAuthChanged((u) => {
    if (!u && !ended) {
      ended = true;
      clearMarkers();
      showEndedOverlay("Sesi login admin tidak ditemukan lagi. Masuk lagi untuk melanjutkan.");
    }
  });
  startIdleWatch();

  const panel = await import("./admin-panel.js");
  await panel.startPanel({
    master,
    onDenied: () => {
      // Rules master menolak akun ini: bukan admin yang sah.
      endSession("lost");
    },
  });
  setStatus("");
  document.getElementById("adminApp").style.display = "";
}

document.getElementById("btnLogout").addEventListener("click", () => endSession("logout"));

if (!MODE_MULTI) {
  goLogin();
} else {
  boot().catch((e) => {
    console.error("Gagal memuat panel admin:", e);
    setStatus(
      "Gagal memuat panel. Periksa koneksi internet lalu muat ulang halaman. Sesi admin Anda tidak terganggu."
    );
  });
}
