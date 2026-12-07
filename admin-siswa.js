// LUDUS — Menu Siswa panel admin (Tahap 3B; aturan pendaftaran disamakan di Tahap 4).
//
// Mendaftarkan siswa ke server data yang sedang disambungkan, dan mencari siswa.
//
// BENTUK DOKUMEN = guru.js::submitNewStudent (apa adanya):
//   { uid, nama (ternormalisasi), namaDisplay, passwordHash, kelas, role: "siswa",
//     createdAt, createdBy }, disimpan di users/{uid} (id dokumen = uid).
// Aturan pendaftaran (password lengkap = dasar + kode server, hash lama, tolak
// duplikat nama + kelas + password identik, bentuk dokumen) ada di
// student-register.js dan dipakai bersama guru-student-ui.js (Tahap 4).
// createdBy = "admin" (bukan uid guru).
import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  where,
  limit,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { esc, $, setMsg, toast, errorText, attachCopyButton } from "./admin-ui.js";
import { getConnection } from "./admin-shared.js";
import { normalizeName, generateUid } from "./auth-helpers.js";
import {
  prepareStudentRegistration,
  hasIdenticalStudent,
  buildStudentProfile,
} from "./student-register.js";
import { waitForWriteSync } from "./sync-helpers.js";

const ADMIN_MARK = "admin";
const SEARCH_LIMIT = 50;

let root = null;
let busy = false;

function render() {
  const c = getConnection();
  if (!c) {
    root.innerHTML =
      '<div class="adm-head"><h2 class="page-title">Siswa</h2></div>' +
      '<div class="adm-warnbox">Pilih server data di bilah atas lalu tekan Sambungkan untuk mendaftarkan atau mencari siswa.</div>';
    return;
  }
  root.innerHTML =
    '<div class="adm-head"><h2 class="page-title">Siswa di server ' + esc(c.code) + "</h2></div>" +
    '<div class="card adm-card"><h3>Daftarkan siswa</h3>' +
    '<div class="form-group"><label for="sisNama">Nama siswa</label><input id="sisNama" autocomplete="off"></div>' +
    '<div class="form-group"><label for="sisKelas">Kelas</label><select id="sisKelas"><option value="3">Kelas 3</option><option value="4">Kelas 4</option><option value="5">Kelas 5</option><option value="6">Kelas 6</option></select></div>' +
    '<div class="form-group"><label for="sisPw">Password dasar</label><input id="sisPw" autocomplete="off" placeholder="Buat password untuk siswa ini">' +
    '<div class="adm-sub">Sistem menambahkan kode server ' + esc(c.code) + " di belakangnya. Siswa mengetik password lengkap saat masuk.</div></div>" +
    '<div id="sisMsg" class="adm-msg"></div>' +
    '<div class="adm-actions"><button type="button" class="btn-primary adm-btn" data-act="register">Daftarkan</button></div>' +
    '<div id="sisResult"></div></div>' +
    '<div class="card adm-card"><h3>Cari siswa</h3>' +
    '<div class="form-group"><label for="sisCari">Nama (awalan nama juga cocok)</label><input id="sisCari" autocomplete="off"></div>' +
    '<div id="sisCariMsg" class="adm-msg"></div>' +
    '<div class="adm-actions"><button type="button" class="btn-outline adm-btn" data-act="search">Cari</button></div>' +
    '<div id="sisHasil" class="adm-list"></div></div>';
}

function showResult(namaDisplay, kelas, code, fullPassword) {
  const box = $("#sisResult", root);
  box.innerHTML =
    '<div class="adm-msg show adm-ok">Siswa terdaftar: ' + esc(namaDisplay) + ", kelas " + esc(kelas) + ", server " + esc(code) + ".</div>" +
    '<div class="adm-sub">Password lengkap (ditampilkan sekali; sampaikan ke siswa):</div>' +
    '<div class="adm-secret" id="sisFull"></div>' +
    '<button type="button" class="btn-outline adm-btn" id="sisCopy">Salin</button>';
  $("#sisFull", root).textContent = fullPassword;
  attachCopyButton($("#sisCopy", root), () => fullPassword);
}

async function doRegister() {
  const c = getConnection();
  const msg = $("#sisMsg", root);
  setMsg(msg, "");
  $("#sisResult", root).innerHTML = "";
  const nama = $("#sisNama", root).value.trim();
  const kelas = $("#sisKelas", root).value;
  const base = $("#sisPw", root).value;
  if (!nama) return setMsg(msg, "Isi nama siswa.", "error");
  const prep = prepareStudentRegistration(base, c.code);
  if (prep.error) return setMsg(msg, prep.error, "error");

  const full = prep.fullPassword;
  const normNama = normalizeName(nama);
  const fc = c.fc;

  try {
    // Tolak duplikat nama + kelas + password identik di server ini.
    const dup = await getDocs(
      query(
        collection(fc.db, "users"),
        where("nama", "==", normNama),
        where("kelas", "==", kelas),
        where("role", "==", "siswa")
      )
    );
    const existing = [];
    dup.forEach((d) => existing.push(d.data()));
    if (hasIdenticalStudent(existing, prep.passwordHash)) {
      return setMsg(msg, "Siswa dengan nama, kelas, dan password yang sama persis sudah terdaftar di server " + c.code + ". Pakai password dasar lain.", "error");
    }

    const uid = generateUid();
    const profile = buildStudentProfile({
      uid,
      normNama,
      namaDisplay: nama,
      passwordHash: prep.passwordHash,
      kelas,
      createdBy: ADMIN_MARK,
      now: Date.now(),
    });
    const ref = doc(fc.db, "users", uid);
    await setDoc(ref, profile);
    await waitForWriteSync(ref);
  } catch (e) {
    if (e && e.message === "TIMEOUT") {
      return setMsg(msg, "Belum ada konfirmasi dari server setelah 15 detik. Data MUNGKIN belum tersimpan: cari nama siswa dulu sebelum mendaftarkan ulang (supaya tidak dobel).", "warn");
    }
    return setMsg(msg, "Gagal mendaftarkan siswa: " + errorText(e), "error");
  }
  $("#sisNama", root).value = "";
  $("#sisPw", root).value = "";
  toast("Siswa terdaftar.");
  showResult(nama, kelas, c.code, full);
}

async function doSearch() {
  const c = getConnection();
  const msg = $("#sisCariMsg", root);
  const out = $("#sisHasil", root);
  setMsg(msg, "");
  out.innerHTML = "";
  const q = normalizeName($("#sisCari", root).value);
  if (!q) return setMsg(msg, "Isi nama yang dicari.", "error");
  try {
    // Rentang pada satu field (tanpa indeks gabungan); role disaring di klien.
    const snap = await getDocs(
      query(
        collection(c.fc.db, "users"),
        where("nama", ">=", q),
        where("nama", "<=", q + "\uf8ff"),
        limit(SEARCH_LIMIT)
      )
    );
    const rows = [];
    snap.forEach((d) => {
      const x = d.data();
      if (x.role === "siswa") rows.push({ id: d.id, ...x });
    });
    if (!rows.length) return setMsg(msg, "Tidak ada siswa dengan nama itu di server " + c.code + ".", "warn");
    out.innerHTML = rows
      .map(
        (r) =>
          '<div class="adm-row"><div class="adm-row-main"><strong>' + esc(r.namaDisplay || r.nama) + "</strong>" +
          '<div class="adm-sub">kelas ' + esc(r.kelas) + " | dibuat oleh " + esc(r.createdBy === ADMIN_MARK ? "admin" : r.createdBy ? "guru" : "-") + " | id " + esc(r.id) + "</div></div></div>"
      )
      .join("");
    if (snap.size >= SEARCH_LIMIT) setMsg(msg, "Hanya " + SEARCH_LIMIT + " hasil pertama yang ditampilkan. Persempit nama.", "warn");
  } catch (e) {
    setMsg(msg, "Gagal mencari: " + errorText(e), "error");
  }
}

export async function mount(el) {
  root = el;
  render();
  root.addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-act]");
    if (!b || busy) return;
    busy = true;
    b.disabled = true;
    try {
      if (b.dataset.act === "register") await doRegister();
      else if (b.dataset.act === "search") await doSearch();
    } finally {
      busy = false;
      b.disabled = false;
    }
  });
}

export function onConnectionChange() {
  render();
}

export async function onShow() {
  render();
}
