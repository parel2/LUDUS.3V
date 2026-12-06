// LUDUS — Konfigurasi database MASTER (project Firebase "ludus-3cc32").
//
// Ini config web Firebase (bukan rahasia; keamanan data master ditegakkan oleh
// Firestore Rules master, bukan oleh kerahasiaan nilai ini). Tanpa Analytics /
// measurementId.
//
// Master HANYA boleh diakses lewat master-connection.js. Master tidak pernah
// dipakai sebagai server data: firebase-config.js menolak config dengan
// projectId ini (lihat assertNotMaster di sana).
export const MASTER_APP_NAME = "master";
export const MASTER_PROJECT_ID = "ludus-3cc32";

export const masterConfig = {
  apiKey: "AIzaSyCS6GFgDfBFZq3x2r8nmpRD7PucQjNf7HI",
  authDomain: "ludus-3cc32.firebaseapp.com",
  projectId: "ludus-3cc32",
  storageBucket: "ludus-3cc32.firebasestorage.app",
  messagingSenderId: "876048138502",
  appId: "1:876048138502:web:79a6a486c3260b40bd9e87",
};
