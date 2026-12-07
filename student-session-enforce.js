// LUDUS — Penegak penjaga server halaman siswa (Tahap 4, sub-tugas D).
//
// Diimpor oleh siswa.js dan kuis.js. Mode lama: tidak melakukan apa pun. Mode
// multi: bila student-session-guard.js menilai server tidak cocok, session
// dibuang, halaman diarahkan ke login, dan modul ini MELEMPAR galat supaya
// siswa.js/kuis.js (yang mengimpornya) tidak dijalankan: tidak ada listener
// Firestore yang terpasang ke server yang salah. Sebabnya dicatat di konsol.
import { MODE_MULTI } from "./app-mode.js";
import { getActiveServerId, getStoredServer } from "./firebase-config.js";
import { evaluateStudentSession } from "./student-session-guard.js";

if (MODE_MULTI) {
  let user = null;
  try {
    user = JSON.parse(sessionStorage.getItem("user") || "null");
  } catch (e) {
    user = null;
  }
  const stored = getStoredServer();
  const verdict = evaluateStudentSession({
    multi: true,
    user,
    activeServerId: getActiveServerId(),
    storedServerId: stored ? stored.serverId : null,
  });
  if (verdict.legacySession) {
    console.info("Session siswa tanpa serverId; memakai server aktif tersimpan.");
  }
  if (!verdict.ok) {
    console.warn("Halaman siswa dihentikan, login ulang diperlukan:", verdict.reason);
    try {
      sessionStorage.removeItem("user");
    } catch (e) {
      /* abaikan */
    }
    window.location.href = "index.html";
    throw new Error("student-session-guard: " + verdict.reason);
  }
}
