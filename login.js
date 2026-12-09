import {
  db,
  collection,
  query,
  where,
  getDocs,
  setDoc,
  doc,
  useServer,
  saveActiveServer,
  getStoredServer,
} from "./firebase-config.js";
import { hashPassword, normalizeName, generateUid } from "./auth-helpers.js";
import { seedModules } from "./seed-modules.js";
import { waitForWriteSync } from "./sync-helpers.js";
import { MODE_MULTI, LEGACY_TEACHER_CODE_ENABLED } from "./app-mode.js";
import { verifySecret } from "./crypto-hash.js";
import { loginSiswaMulti } from "./student-login.js";
import { STUDENT_MESSAGES, classifyFirebaseError } from "./student-login-plan.js";
import {
  shouldRefreshTeacherCache,
  LOGIN_SOURCE_ONLINE,
  LOGIN_SOURCE_OFFLINE,
} from "./teacher-cache-policy.js";

// Mode lama: seed saat halaman dimuat (seperti sebelumnya).
// Mode multi: TIDAK saat halaman login dimuat. seedModules() dipanggil hanya
// setelah server guru ditentukan (startTeacherSession), tidak pernah untuk
// admin dan tidak pernah ke master (SPEC bagian 8).
if (!MODE_MULTI) {
  seedModules();
}

window.switchRole = function (role) {
  const tabSiswa = document.getElementById("tabSiswa");
  const tabGuru = document.getElementById("tabGuru");
  const formSiswa = document.getElementById("formSiswa");
  const formGuru = document.getElementById("formGuru");
  const err = document.getElementById("errorMsg");
  err.classList.remove("show");

  if (role === "siswa") {
    tabSiswa.classList.add("active");
    tabGuru.classList.remove("active");
    formSiswa.style.display = "";
    formGuru.style.display = "none";
  } else {
    tabGuru.classList.add("active");
    tabSiswa.classList.remove("active");
    formGuru.style.display = "";
    formSiswa.style.display = "none";
  }
};

function showError(msg) {
  const el = document.getElementById("errorMsg");
  el.textContent = msg;
  el.classList.add("show");
}

window.loginSiswa = async function (event) {
  event.preventDefault();
  const nama = document.getElementById("siswaNama").value;
  const password = document.getElementById("siswaPassword").value;
  const kelas = document.getElementById("siswaKelas").value;

  if (!nama || !password || !kelas) {
    showError("Isi semua kolom terlebih dahulu.");
    return false;
  }

  const normNama = normalizeName(nama);

  // MODE MULTI (Tahap 4, SPEC bagian 5): server ditentukan oleh 2 karakter
  // terakhir password, bukan oleh server tersimpan di perangkat. Logika ada di
  // student-login.js. Mode lama TIDAK melewati cabang ini.
  if (MODE_MULTI) {
    try {
      const res = await loginSiswaMulti({ normNama, kelas, password });
      if (res.ok) {
        sessionStorage.setItem("user", JSON.stringify(res.session));
        window.location.href = "siswa.html";
        return false;
      }
      showError(res.message);
    } catch (err) {
      console.error("Login siswa (multi) error:", err);
      const kind = classifyFirebaseError(err, navigator.onLine);
      showError(
        kind === "network"
          ? STUDENT_MESSAGES.NETWORK
          : kind === "denied"
            ? STUDENT_MESSAGES.DENIED
            : STUDENT_MESSAGES.UNEXPECTED
      );
    }
    return false;
  }

  const pwHash = hashPassword(password);

  try {
    const q = query(
      collection(db, "users"),
      where("nama", "==", normNama),
      where("kelas", "==", kelas),
      where("role", "==", "siswa")
    );
    const snap = await getDocs(q);

    let matched = null;
    snap.forEach((d) => {
      const data = d.data();
      if (data.passwordHash === pwHash) {
        matched = { id: d.id, ...data };
      }
    });

    if (matched) {
      sessionStorage.setItem("user", JSON.stringify(matched));
      window.location.href = "siswa.html";
      return false;
    }

    // Akun siswa hanya bisa dibuat oleh guru lewat Dashboard Guru.
    // Tidak ada lagi pendaftaran otomatis di sini.
    showError("Nama, kelas, atau password salah. Jika kamu belum punya akun, minta gurumu mendaftarkanmu terlebih dahulu.");
    return false;
  } catch (err) {
    console.error("Login siswa error:", err);
    showError("Gagal masuk. Periksa koneksi internet lalu coba lagi.");
    return false;
  }
};

window.loginGuru = async function (event) {
  event.preventDefault();
  const nama = document.getElementById("guruNama").value;
  const password = document.getElementById("guruPassword").value;
  const kode = document.getElementById("guruKode").value;

  if (!nama || !password || !kode) {
    showError("Isi semua kolom terlebih dahulu.");
    return false;
  }

  if (MODE_MULTI) {
    return loginGuruMulti(nama, password, kode);
  }
  return loginGuruLegacy(nama, password, kode);
};

// ============================================================================
// MODE LAMA (MODE_MULTI = false) — dipindahkan apa adanya dari versi
// sebelumnya, tanpa perubahan perilaku. Hanya dibungkus flag
// LEGACY_TEACHER_CODE_ENABLED. TIDAK dipakai saat MODE_MULTI true.
// ============================================================================
async function loginGuruLegacy(nama, password, kode) {
  if (!LEGACY_TEACHER_CODE_ENABLED) {
    showError("Login guru sedang dinonaktifkan.");
    return false;
  }

  if (kode !== "n2oktena_3030") {
    showError("Kode Guru salah. Akses ditolak.");
    return false;
  }

  const normNama = normalizeName(nama);
  const pwHash = hashPassword(password);

  try {
    const q = query(
      collection(db, "users"),
      where("nama", "==", normNama),
      where("role", "==", "guru")
    );
    const snap = await getDocs(q);

    let matched = null;
    snap.forEach((d) => {
      const data = d.data();
      if (data.passwordHash === pwHash) {
        matched = { id: d.id, ...data };
      }
    });

    if (matched) {
      sessionStorage.setItem("user", JSON.stringify(matched));
      window.location.href = "guru.html";
      return false;
    }

    // Auto-register as new teacher profile
    const newUid = generateUid();
    const newProfile = {
      uid: newUid,
      nama: normNama,
      namaDisplay: nama.trim(),
      passwordHash: pwHash,
      role: "guru",
      isGuru: true,
      createdAt: Date.now(),
    };
    const newRef = doc(db, "users", newUid);
    await setDoc(newRef, newProfile);

    try {
      await waitForWriteSync(newRef, 10000);
    } catch (syncErr) {
      // Tetap lanjut login secara lokal supaya guru tidak terkunci saat
      // koneksi lemah, tapi beri peringatan supaya guru tahu akunnya belum
      // pasti tersimpan di server (misal belum bisa dipakai login dari
      // perangkat lain sampai koneksi pulih dan sempat sinkron).
      console.warn("Akun guru baru belum terkonfirmasi ke server:", syncErr);
      alert(
        "Peringatan: koneksi lemah/terputus. Akun guru barumu tersimpan sementara di perangkat ini, " +
        "tapi belum terkonfirmasi ke server. Sebaiknya tetap online sebentar sebelum menutup halaman ini."
      );
    }

    sessionStorage.setItem("user", JSON.stringify(newProfile));
    window.location.href = "guru.html";
    return false;
  } catch (err) {
    console.error("Login guru error:", err);
    showError("Gagal masuk. Periksa koneksi internet lalu coba lagi.");
    return false;
  }
}

// ============================================================================
// MODE MULTI (MODE_MULTI = true) — login guru/admin lewat database MASTER.
// Tidak ada kode guru bawaan dan tidak ada auto-register di jalur ini.
//
// Urutan (docs/SPEC.md bagian 3 dan 6):
//   1. get master teachers/{nama ternormalisasi}.
//   2. Dokumen guru ADA (teacher !== null): hanya login guru yang dicoba.
//      Cocokkan hash password DAN kode (PBKDF2), pastikan aktif === true, ambil
//      serverId; get master servers/{serverId}; sambung lewat useServer, simpan
//      lewat saveActiveServer, buat session, seedModules(), buka guru.html.
//      Bila password/kode salah atau guru tidak aktif: pesan umum, SELESAI.
//      Firebase Auth TIDAK disentuh (Tahap 3A 0.1, HANDOFF Risiko #20).
//   3. Dokumen guru TIDAK ADA (teacher === null): coba sign-in admin (Firebase
//      Auth). Berhasil -> penanda sesi admin + admin.html.
//      (T-07) Sebelum sign-in, jeda bertahap di sisi klien (login-throttle.js)
//      dicek; selama jeda, Auth tidak dipanggil dan pesannya tetap pesan umum.
//   4. Gagal semua -> pesan umum yang tidak membocorkan mana yang salah.
//   5. Master tidak terjangkau -> hanya boleh masuk bila ada cache guru yang
//      sama DAN server aktif tersimpan, cache belum lewat 7 hari, dan
//      password+kode cocok dengan cache (Tahap 3A 0.3, Risiko #21).
//
// Pesan error (Tahap 3A 0.2): "periksa koneksi internet" HANYA untuk gangguan
// jaringan sungguhan. Kesalahan lain (konfigurasi server, penyimpanan browser,
// galat program) memakai pesan sendiri supaya pengguna tidak salah arah.
//
// Konsekuensi langkah 2: nama login guru yang sama dengan nama login admin
// mengunci login admin. Pemulihan: hapus dokumen guru itu lewat Firebase Console.
// ============================================================================
const GENERIC_FAIL = "Nama, password, atau kode salah.";
const NET_FAIL = "Gagal masuk. Periksa koneksi internet lalu coba lagi.";
const UNEXPECTED_FAIL =
  "Terjadi kesalahan pada aplikasi, bukan karena koneksi. Muat ulang halaman lalu coba lagi; bila tetap gagal, hubungi admin.";
const SERVER_CONFIG_FAIL =
  "Server untuk akun ini belum bisa dipakai karena pengaturannya bermasalah. Hubungi admin.";
const STORAGE_FAIL =
  "Gagal menyimpan pengaturan di perangkat ini (penyimpanan browser penuh atau dimatikan, mis. mode privat). Periksa pengaturan browser lalu coba lagi.";
const MASTER_DENIED_FAIL =
  "Akses ke data akun ditolak oleh server. Hubungi admin.";
const TEACHER_CACHE_KEY = "ludus.teacherCache";
const ADMIN_SESSION_KEY = "ludus.adminSession";
const ADMIN_DATA_SERVER_KEY = "ludus.adminDataServer";
// Cache login offline guru hanya berlaku 7 hari sejak terakhir berhasil login
// online (Risiko #21): guru yang dinonaktifkan tidak bisa masuk offline selamanya.
const TEACHER_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

// Hanya gangguan jaringan sungguhan. TypeError TIDAK lagi dianggap jaringan
// (itu bisa galat program); kegagalan memuat modul CDN ditangani terpisah.
function isNetworkError(err) {
  const code = err && err.code;
  return (
    code === "unavailable" ||
    code === "deadline-exceeded" ||
    code === "auth/network-request-failed" ||
    !navigator.onLine
  );
}

// Kesalahan yang pesannya sudah siap ditampilkan ke pengguna.
function userError(message, cause) {
  const e = new Error(message);
  e.userMessage = message;
  e.cause = cause;
  return e;
}

// Password dan kode DUA-DUANYA selalu dihitung (tanpa short-circuit) supaya
// waktu respons tidak membedakan mana yang salah.
async function teacherMatches(t, password, kode) {
  if (!t || typeof t !== "object") return false;
  const pwOk = await verifySecret(password, {
    hash: t.passwordHash,
    salt: t.salt,
    iterations: t.iterasi,
  });
  const kodeOk = await verifySecret(kode, {
    hash: t.kodeHash,
    salt: t.kodeSalt,
    iterations: t.iterasi,
  });
  return pwOk && kodeOk && t.aktif === true && /^\d{2}$/.test(String(t.serverId));
}

function cacheTeacher(id, t) {
  try {
    // Salinan dokumen guru yang memang dapat di-get publik oleh Rules master;
    // dipakai hanya untuk verifikasi login offline di perangkat ini.
    localStorage.setItem(
      TEACHER_CACHE_KEY,
      JSON.stringify({
        id,
        namaDisplay: t.namaDisplay || "",
        passwordHash: t.passwordHash,
        salt: t.salt,
        iterasi: t.iterasi,
        kodeHash: t.kodeHash,
        kodeSalt: t.kodeSalt,
        aktif: true,
        serverId: String(t.serverId),
        savedAt: Date.now(),
      })
    );
  } catch (e) {
    console.warn("Gagal menyimpan cache login offline:", e);
  }
}

function readTeacherCache() {
  try {
    const raw = localStorage.getItem(TEACHER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function clearTeacherCache() {
  try {
    localStorage.removeItem(TEACHER_CACHE_KEY);
  } catch (e) {
    console.warn("Gagal menghapus cache login offline:", e);
  }
}

// Cache valid hanya bila savedAt berupa waktu masuk akal dan belum lewat 7 hari.
function isCacheFresh(cache) {
  const at = cache && Number(cache.savedAt);
  if (!Number.isFinite(at)) return false;
  const age = Date.now() - at;
  return age >= -60 * 1000 && age <= TEACHER_CACHE_MAX_AGE_MS;
}

// Master terjangkau dan menunjukkan guru yang di-cache sudah tidak ada, tidak
// aktif, atau pindah server: cache itu tidak boleh dipakai lagi.
function reconcileCacheWithMaster(normNama, teacher) {
  const cache = readTeacherCache();
  if (!cache || cache.id !== normNama) return;
  if (
    teacher === null ||
    teacher.aktif !== true ||
    String(teacher.serverId) !== String(cache.serverId)
  ) {
    clearTeacherCache();
  }
}

// Menyambung ke server guru, menyimpannya, membuat session guru, lalu ke guru.html.
// Session TIDAK memuat passwordHash/kode. guru.js hanya membutuhkan role, uid,
// dan namaDisplay||nama dari session; ia tidak membaca dokumen guru di koleksi
// users, jadi tidak ada dokumen yang perlu dibuat di server data.
// Kegagalan dilempar sebagai userError() dengan pesan yang tepat sasaran.
//
// (T-23) `source` menentukan apakah cache login offline (termasuk savedAt)
// diperbarui. Hanya login ONLINE yang boleh memperbaruinya; login offline
// tidak boleh, supaya batas 7 hari tidak bergeser. Bawaan "online" menjaga
// pemanggil lama (loginGuruMulti) tetap berperilaku sama.
function startTeacherSession(normNama, teacher, serverId, config, source = LOGIN_SOURCE_ONLINE) {
  try {
    useServer(config, serverId); // melempar bila config tidak valid / master
  } catch (e) {
    console.error("Config server guru ditolak:", e);
    throw userError(SERVER_CONFIG_FAIL, e);
  }
  if (!saveActiveServer(serverId, config)) {
    // Tanpa ini guru.html akan jatuh ke server 1 secara diam-diam.
    throw userError(STORAGE_FAIL);
  }
  if (shouldRefreshTeacherCache(source)) {
    cacheTeacher(normNama, teacher);
  }

  const session = {
    id: "t_" + normNama,
    uid: "t_" + normNama, // deterministik; dipakai guru.js untuk createdBy dst.
    nama: normNama,
    namaDisplay: teacher.namaDisplay || normNama,
    role: "guru",
    isGuru: true,
    serverId: String(serverId),
    createdAt: Date.now(),
  };
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.setItem("user", JSON.stringify(session));

  seedModules(); // server sudah ditentukan; tidak pernah ke master
  window.location.href = "guru.html";
}

function startAdminSession() {
  // Penanda sesi admin (bukan pengaman: keamanan ada di Rules master + Firebase
  // Auth). Tidak menyimpan nama/password/kode. Tidak ada server data yang
  // dipilih; seedModules() tidak dipanggil.
  sessionStorage.removeItem("user");
  sessionStorage.setItem(
    ADMIN_SESSION_KEY,
    JSON.stringify({ role: "admin", at: Date.now() })
  );
  window.location.href = "admin.html";
}

async function offlineTeacherLogin(normNama, password, kode) {
  const cache = readTeacherCache();
  const stored = getStoredServer();
  if (!cache || !stored) return false;
  if (cache.id !== normNama || String(cache.serverId) !== stored.serverId) return false;
  if (!isCacheFresh(cache)) {
    // Lewat 7 hari: tidak dipakai lagi; wajib login online.
    clearTeacherCache();
    return false;
  }
  if (!(await teacherMatches(cache, password, kode))) return false;
  // (T-23) Login offline tidak memperbarui cache/savedAt.
  startTeacherSession(normNama, cache, stored.serverId, stored.config, LOGIN_SOURCE_OFFLINE);
  return true;
}

function showMultiLoginError(err) {
  if (err && err.userMessage) {
    showError(err.userMessage);
  } else if (isNetworkError(err)) {
    showError(NET_FAIL);
  } else if (err && err.code === "permission-denied") {
    showError(MASTER_DENIED_FAIL);
  } else {
    showError(UNEXPECTED_FAIL);
  }
}

// Kode galat Auth yang berarti "kredensial salah" -> pesan umum (tidak
// membocorkan mana yang salah). Kode lain = masalah lain, jangan dibilang salah isian.
const AUTH_CREDENTIAL_CODES = new Set([
  "auth/invalid-credential",
  "auth/wrong-password",
  "auth/user-not-found",
  "auth/invalid-login-credentials",
  "auth/missing-password",
]);

async function loginGuruMulti(nama, password, kode) {
  const normNama = normalizeName(nama);
  try {
    let master = null;
    let teacher = null;
    let masterReachable = true;

    // Memuat modul master dari CDN: gagal = anggap jaringan.
    try {
      master = await import("./master-connection.js");
    } catch (err) {
      masterReachable = false;
      console.warn("Modul master gagal dimuat:", err);
    }

    if (masterReachable) {
      try {
        if (master.isValidDocId(normNama)) {
          teacher = await master.getTeacher(normNama);
        }
      } catch (err) {
        if (!isNetworkError(err)) throw err;
        masterReachable = false;
        console.warn("Master tidak terjangkau:", err);
      }
    }

    if (!masterReachable) {
      if (await offlineTeacherLogin(normNama, password, kode)) return false;
      showError(NET_FAIL);
      return false;
    }

    // Master terjangkau: cache offline yang sudah tidak sah dibuang.
    reconcileCacheWithMaster(normNama, teacher);

    // 1-2. Dokumen guru ADA di master: hanya login guru yang dicoba.
    if (teacher !== null) {
      if (await teacherMatches(teacher, password, kode)) {
        const serverId = String(teacher.serverId);
        const srv = await master.getServer(serverId);
        if (srv && srv.aktif === true && srv.config) {
          startTeacherSession(normNama, teacher, serverId, srv.config);
          return false;
        }
        showError("Server untuk akun ini belum aktif. Hubungi admin.");
        return false;
      }
      // Dokumen guru ada tetapi password/kode salah atau guru tidak aktif:
      // pesan umum, Firebase Auth TIDAK disentuh (SPEC bagian 3, Risiko #20).
      showError(GENERIC_FAIL);
      return false;
    }

    // 3. Dokumen guru TIDAK ADA: coba sign-in admin.
    // (T-07) Jeda bertahap di sisi klien. Dimuat dinamis dan hanya di jalur
    // ini; bila gagal dimuat, pembatas dilewati (admin tidak boleh terkunci
    // karena galat pemuatan). Selama jeda, Auth tidak dipanggil dan pesannya
    // sama dengan kredensial salah, jadi tidak membocorkan apakah nama itu
    // terdaftar.
    let throttle = null;
    try {
      throttle = await import("./login-throttle.js");
    } catch (err) {
      console.warn("Pembatas login admin gagal dimuat, dilewati:", err);
    }
    let throttleState = null;
    if (throttle) {
      throttleState = throttle.loadState(sessionStorage);
      if (throttle.secondsToWait(throttleState, Date.now()) > 0) {
        showError(GENERIC_FAIL);
        return false;
      }
    }
    try {
      await master.signInAdmin(nama, password, kode);
    } catch (err) {
      if (isNetworkError(err)) {
        showError(NET_FAIL);
      } else if (err && err.code === "auth/too-many-requests") {
        showError("Terlalu banyak percobaan. Coba lagi beberapa saat lagi.");
      } else if (err && AUTH_CREDENTIAL_CODES.has(err.code)) {
        // Hanya kegagalan kredensial yang dihitung (bukan jaringan/galat lain).
        if (throttle) {
          throttle.saveState(
            sessionStorage,
            throttle.registerFailure(throttleState, Date.now())
          );
        }
        showError(GENERIC_FAIL); // 4. tidak membocorkan mana yang salah
      } else {
        console.error("Sign-in admin gagal (bukan salah isian):", err);
        showError(UNEXPECTED_FAIL);
      }
      return false;
    }
    if (throttle) throttle.clearState(sessionStorage); // berhasil: penghitung reset
    startAdminSession();
    return false;
  } catch (err) {
    console.error("Login guru (multi) error:", err);
    showMultiLoginError(err);
    return false;
  }
}

// ============================================================================
// Sesi admin yang tertinggal (Risiko #25). Bila halaman login dibuka sementara
// penanda sesi admin masih ada (admin menekan Kembali dari admin.html tanpa
// Keluar), sesi Firebase Auth admin dibersihkan di sini. Hanya mode multi dan
// hanya bila penanda ada, jadi pengunjung biasa tidak memuat master sama sekali.
// Reload admin.html TIDAK lewat sini, jadi admin tidak terlempar saat reload.
// ============================================================================
async function cleanupStaleAdminSession() {
  if (!MODE_MULTI) return;
  let marked = false;
  try {
    marked = !!sessionStorage.getItem(ADMIN_SESSION_KEY);
  } catch (e) {
    return;
  }
  if (!marked) return;
  try {
    const master = await import("./master-connection.js");
    await master.signOutAdmin();
  } catch (e) {
    console.warn("Gagal membersihkan sesi admin yang tertinggal:", e);
  }
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    sessionStorage.removeItem(ADMIN_DATA_SERVER_KEY);
  } catch (e) {
    /* abaikan */
  }
}

cleanupStaleAdminSession();
window.addEventListener("pageshow", (ev) => {
  if (ev.persisted) cleanupStaleAdminSession();
});
