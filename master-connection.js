import {
  initializeApp,
  getApps,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getAuth,
  setPersistence,
  browserSessionPersistence,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { masterConfig, MASTER_APP_NAME } from "./master-config.js";
import { ADMIN_EMAIL } from "./admin-account.js";

// ============================================================================
// KONEKSI MASTER — terpisah total dari firebase-config.js.
//
// - App Firebase kedua bernama "master" (project ludus-3cc32).
// - TIDAK pernah diekspor sebagai `db`, dan firebase-config.js menolak config
//   master, sehingga Reset Total, Export, dan semua kode lama tidak mungkin
//   menyentuh master.
// - Hanya dimuat di MODE_MULTI (login.js memakai import() dinamis), jadi di mode
//   lama tidak ada yang dimuat dari file ini.
// - Firestore master TIDAK memakai persistensi offline (IndexedDB): dokumen
//   teachers berisi hash, jadi tidak disimpan di cache Firestore. Jalur offline
//   guru memakai cache terverifikasi di login.js.
// - Rules master: get terbuka untuk servers dan teachers; list dan tulis hanya
//   admin (Auth). Karena itu semua pembacaan di sini memakai getDoc (tanpa list).
// ============================================================================

let masterApp = null;
let masterDb = null;
let masterAuth = null;

function ensureApp() {
  if (masterApp) return masterApp;
  masterApp =
    getApps().find((a) => a.name === MASTER_APP_NAME) ||
    initializeApp(masterConfig, MASTER_APP_NAME);
  return masterApp;
}

export function getMasterDb() {
  if (!masterDb) masterDb = getFirestore(ensureApp());
  return masterDb;
}

export function getMasterAuth() {
  if (!masterAuth) masterAuth = getAuth(ensureApp());
  return masterAuth;
}

// id dokumen Firestore yang sah (tanpa "/", bukan "." atau "..", bukan "__x__")
export function isValidDocId(id) {
  return (
    typeof id === "string" &&
    id !== "" &&
    id.length <= 200 &&
    !id.includes("/") &&
    id !== "." &&
    id !== ".." &&
    !/^__.*__$/.test(id)
  );
}

/** teachers/{nama ternormalisasi} -> data dokumen, atau null bila tidak ada. */
export async function getTeacher(normalizedName) {
  if (!isValidDocId(normalizedName)) return null;
  const snap = await getDoc(doc(getMasterDb(), "teachers", normalizedName));
  return snap.exists() ? snap.data() : null;
}

/** servers/{kode 2 digit} -> data dokumen, atau null bila tidak ada. */
export async function getServer(code) {
  const c = String(code);
  if (!/^\d{2}$/.test(c)) return null;
  const snap = await getDoc(doc(getMasterDb(), "servers", c));
  return snap.exists() ? snap.data() : null;
}

/**
 * Sign-in admin ke Firebase Auth (project master). Password akun dirangkai saat
 * runtime: nama (trim, huruf kecil) + "|" + password + "|" + kode
 * (docs/SPEC.md bagian 3). Sesi Auth hanya bertahan selama tab/sesi browser
 * (browserSessionPersistence). Melempar error bila gagal.
 */
export async function signInAdmin(nama, password, kode) {
  const auth = getMasterAuth();
  await setPersistence(auth, browserSessionPersistence);
  const secret =
    String(nama).trim().toLowerCase() + "|" + String(password) + "|" + String(kode);
  const cred = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, secret);
  return cred.user;
}

export async function signOutAdmin() {
  await signOut(getMasterAuth());
}

export function onAdminAuthChanged(callback) {
  return onAuthStateChanged(getMasterAuth(), callback);
}
