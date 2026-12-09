// LUDUS — Penegak penjaga server halaman guru (Tahap 5, PR 5A).
//
// Diimpor PERTAMA oleh guru.js. Mode lama: tidak melakukan apa pun. Mode
// multi: bila teacher-session-guard.js menilai server tidak cocok, session
// dibuang, halaman diarahkan ke login, dan modul ini MELEMPAR galat supaya
// guru.js tidak dijalankan (tidak ada listener ke server yang salah).
import { MODE_MULTI } from "./app-mode.js";
import { getActiveServerId, getStoredServer } from "./firebase-config.js";
import { evaluateTeacherSession } from "./teacher-session-guard.js";

if (MODE_MULTI) {
  let user = null;
  try {
    user = JSON.parse(sessionStorage.getItem("user") || "null");
  } catch (e) {
    user = null;
  }
  const stored = getStoredServer();
  const verdict = evaluateTeacherSession({
    multi: true,
    user,
    activeServerId: getActiveServerId(),
    storedServerId: stored ? stored.serverId : null,
    now: Date.now(),
  });
  if (!verdict.ok) {
    console.warn("Halaman guru dihentikan, login ulang diperlukan:", verdict.reason);
    try {
      sessionStorage.removeItem("user");
    } catch (e) {
      /* abaikan */
    }
    window.location.href = "index.html";
    throw new Error("teacher-session-guard: " + verdict.reason);
  }
}
