// LUDUS — Pendaftaran siswa oleh guru, HANYA mode multi (Tahap 4, sub-tugas C).
//
// Dimuat dinamis oleh guru.js::submitNewStudent bila MODE_MULTI true; mode lama
// tidak pernah memuat file ini dan memakai alur guru.js yang lama.
//
// Aturan (SPEC bagian 5, logika di student-register.js):
//  - guru mengetik password DASAR; yang disimpan = dasar + kode server guru
//    (serverId dari session guru), password lengkap ditampilkan sekali + tombol Salin;
//  - hanya menulis ke server guru: koneksi aktif harus sama dengan session.serverId;
//  - tolak bila nama + kelas + password identik sudah ada di server itu;
//  - bentuk dokumen sama dengan versi lama (tanpa id, createdBy = uid guru) dan
//    passwordHash memakai hashPassword lama (keputusan hash Tahap 4).
import {
  db,
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  getActiveServerId,
} from "./firebase-config.js";
import { normalizeName, generateUid } from "./auth-helpers.js";
import { waitForWriteSync } from "./sync-helpers.js";
import { copyText } from "./admin-ui.js";
import {
  prepareStudentRegistration,
  hasIdenticalStudent,
  buildStudentProfile,
  guardTeacherServer,
} from "./student-register.js";

const RESULT_ID = "addStudentResult";
let busy = false;

function showMsg(text, kind) {
  const el = document.getElementById("addStudentMsg");
  if (!el) return;
  if (!text) {
    el.style.display = "none";
    el.classList.remove("show");
    return;
  }
  el.textContent = text;
  el.classList.add("show");
  el.style.display = "block";
  if (kind === "pending") {
    el.style.background = "var(--accent-light)";
    el.style.color = "#92400e";
  } else {
    el.style.background = "";
    el.style.color = "";
  }
}

function setSaving(on) {
  const btn = document.getElementById("btnSubmitNewStudent");
  if (!btn) return;
  btn.disabled = on;
  btn.textContent = on ? "Menyimpan..." : "Simpan Siswa";
}

function clearResult() {
  const old = document.getElementById(RESULT_ID);
  if (old) old.remove();
}

// T-19: pembersih kotak hasil untuk pemanggil dari luar modul
// (mis. toggleAddStudentForm di guru.js bila nanti dirangkai).
export function clearAddStudentResult() {
  clearResult();
}

// T-19: kotak hasil memuat password lengkap siswa, jadi ia harus hilang
// setiap kali form tambah siswa ditutup/dibuka lagi (tombol + Tambah Siswa,
// Batal, atau Simpan Siswa) dan saat guru berpindah tab dashboard. Pendetup
// dipasang DI SINI karena modul ini HANYA termuat di mode multi — mode lama
// tidak pernah memuat berkas ini dan tidak pernah punya kotak hasil. Memuat
// ulang halaman juga membersihkannya karena kotak hanya ada di DOM.
let clearHookInstalled = false;
function installClearHook() {
  if (clearHookInstalled) return;
  clearHookInstalled = true;
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    if (
      e.target.closest("#btnToggleAddStudent") ||
      e.target.closest("#btnSubmitNewStudent") ||
      e.target.closest(".nav-tab")
    ) {
      clearResult();
    }
  });
}

function ensureStyle() {
  if (document.getElementById("guruStudentUiStyle")) return;
  const s = document.createElement("style");
  s.id = "guruStudentUiStyle";
  s.textContent =
    "@keyframes gsPop{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}" +
    ".gs-pop{animation:gsPop .35s ease}" +
    ".gs-copied{background:var(--success-light);color:var(--success-dark)}" +
    ".gs-secret{font-family:monospace;font-size:1.25rem;font-weight:700;padding:12px 14px;margin:8px 0;" +
    "background:var(--bg);border-radius:var(--radius);word-break:break-all}";
  document.head.appendChild(s);
}

// Password lengkap hanya ditulis lewat textContent (tidak lewat innerHTML).
function showResult(namaDisplay, kelas, serverId, fullPassword) {
  ensureStyle();
  installClearHook();
  clearResult();
  const card = document.getElementById("addStudentCard");
  if (!card) return;
  const box = document.createElement("div");
  box.id = RESULT_ID;
  box.style.marginTop = "16px";

  const ok = document.createElement("div");
  ok.textContent =
    "Siswa terdaftar: " + namaDisplay + ", kelas " + kelas + ", server " + serverId + ".";
  ok.style.fontWeight = "700";

  const hint = document.createElement("div");
  hint.className = "s-meta";
  hint.textContent =
    "Password lengkap (ditampilkan sekali; sampaikan ke siswa, dua angka terakhir ikut diketik):";

  const secret = document.createElement("div");
  secret.className = "gs-secret";
  secret.textContent = fullPassword;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-outline";
  btn.style.width = "auto";
  btn.textContent = "Salin";
  btn.addEventListener("click", async () => {
    const copied = await copyText(fullPassword);
    btn.textContent = copied ? "Tersalin" : "Gagal menyalin";
    btn.classList.remove("gs-pop");
    void btn.offsetWidth;
    btn.classList.add("gs-pop");
    if (copied) btn.classList.add("gs-copied");
    setTimeout(() => {
      btn.textContent = "Salin";
      btn.classList.remove("gs-pop", "gs-copied");
    }, 1800);
  });

  box.append(ok, hint, secret, btn);
  card.appendChild(box);

  // Password hilang dari layar begitu guru mulai mengetik siswa berikutnya.
  for (const id of ["newSiswaNama", "newSiswaPassword"]) {
    const input = document.getElementById(id);
    if (input) input.addEventListener("input", clearResult, { once: true });
  }
}

/**
 * @param {object} user session guru (butuh uid dan serverId)
 * @returns {Promise<{ok:boolean, kelas?:string}>}
 */
export async function submitNewStudentMulti(user) {
  if (busy) return { ok: false };
  const namaInput = document.getElementById("newSiswaNama");
  const kelasInput = document.getElementById("newSiswaKelas");
  const passwordInput = document.getElementById("newSiswaPassword");

  showMsg("");
  clearResult();

  const nama = namaInput.value.trim();
  const kelas = kelasInput.value;
  const basePassword = passwordInput.value;

  if (!nama || !String(basePassword).trim()) {
    showMsg("Isi nama dan password siswa terlebih dahulu.", "error");
    return { ok: false };
  }

  const serverErr = guardTeacherServer(user, getActiveServerId());
  if (serverErr) {
    showMsg(serverErr, "error");
    return { ok: false };
  }

  const prep = prepareStudentRegistration(basePassword, user.serverId);
  if (prep.error) {
    showMsg(prep.error, "error");
    return { ok: false };
  }

  const normNama = normalizeName(nama);
  busy = true;
  try {
    const dupSnap = await getDocs(
      query(
        collection(db, "users"),
        where("nama", "==", normNama),
        where("kelas", "==", kelas),
        where("role", "==", "siswa")
      )
    );
    const existing = [];
    dupSnap.forEach((d) => existing.push(d.data()));
    if (hasIdenticalStudent(existing, prep.passwordHash)) {
      showMsg(
        "Siswa dengan nama, kelas, dan password yang sama persis sudah terdaftar di server ini. Pakai password dasar lain.",
        "error"
      );
      return { ok: false };
    }

    const newUid = generateUid();
    const profile = buildStudentProfile({
      uid: newUid,
      normNama,
      namaDisplay: nama,
      passwordHash: prep.passwordHash,
      kelas,
      createdBy: user.uid,
      now: Date.now(),
    });

    setSaving(true);
    showMsg("Menyimpan ke server, mohon tunggu... Jangan tutup halaman ini.", "pending");

    const ref = doc(db, "users", newUid);
    await setDoc(ref, profile);
    await waitForWriteSync(ref);

    setSaving(false);
    showMsg("");
    namaInput.value = "";
    passwordInput.value = "";
    showResult(nama, kelas, user.serverId, prep.fullPassword);
    return { ok: true, kelas };
  } catch (err) {
    setSaving(false);
    if (err && (err.message === "TIMEOUT" || err.isTimeout)) {
      showMsg(
        "Belum ada konfirmasi dari server setelah 15 detik — kemungkinan koneksi internet lemah/terputus. " +
          "Data MUNGKIN belum benar-benar tersimpan. JANGAN tutup halaman ini, tunggu koneksi kembali, lalu periksa apakah siswa sudah muncul di daftar sebelum menambahkan ulang (supaya tidak dobel).",
        "error"
      );
      return { ok: false };
    }
    console.error("Gagal menambahkan siswa (mode multi):", err);
    showMsg("Gagal menyimpan siswa: " + ((err && err.message) || "galat tidak diketahui"), "error");
    return { ok: false };
  } finally {
    busy = false;
  }
}
