// LUDUS — Menu Guru panel admin (Tahap 3B).
//
// Daftar guru, buat guru, nonaktifkan/aktifkan, reset password, ganti kode.
// Hash PBKDF2 lewat crypto-hash.js (via admin-logic.js). Password dan kode asli
// TIDAK pernah disimpan, dicatat, atau ditampilkan ulang; kolom isian dikosongkan
// begitu selesai. Server guru tidak bisa diubah (tidak ada kontrolnya).
import {
  collection,
  doc,
  getDocs,
  runTransaction,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { esc, $, setMsg, toast, confirmDialog, showModal, errorText } from "./admin-ui.js";
import { getMdb, getServers, activeServers, serverSummaries, loadServers } from "./admin-shared.js";
import {
  validateTeacherInput,
  buildTeacherDoc,
  buildCredentialUpdate,
  MIN_SECRET_LENGTH,
} from "./admin-logic.js";
import { PBKDF2_ITERATIONS } from "./crypto-hash.js";

let root = null;
let teachers = []; // hanya field non-rahasia: { id, namaDisplay, serverId, aktif, iterasi }
let busy = false;

const ADMIN_NAME_WARNING =
  "Jangan memakai nama login admin sebagai nama guru, karena itu mengunci login admin. " +
  "(Jika terlanjur: hapus dokumen guru itu lewat Firebase Console, koleksi teachers; lihat HANDOFF Risiko #20.)";

function serverLabel(code) {
  const s = getServers().find((x) => x.code === code);
  return code + (s && s.data.nama ? " - " + s.data.nama : "");
}

function renderList() {
  const list = $("#gurList", root);
  if (!teachers.length) {
    list.innerHTML = '<div class="empty-state">Belum ada guru terdaftar di master.</div>';
    return;
  }
  list.innerHTML = teachers
    .map((t) => {
      const id = esc(t.id);
      return (
        '<div class="adm-row"><div class="adm-row-main"><strong>' + esc(t.namaDisplay || t.id) + "</strong>" +
        '<span class="adm-pill ' + (t.aktif ? "on" : "off") + '">' + (t.aktif ? "Aktif" : "Nonaktif") + "</span>" +
        '<div class="adm-sub">login: ' + id + " | server " + esc(serverLabel(t.serverId)) + "</div></div>" +
        '<div class="adm-row-actions">' +
        '<button type="button" class="btn-outline adm-btn" data-act="toggle" data-id="' + id + '">' + (t.aktif ? "Nonaktifkan" : "Aktifkan") + "</button>" +
        '<button type="button" class="btn-outline adm-btn" data-act="resetpw" data-id="' + id + '">Reset Password</button>' +
        '<button type="button" class="btn-outline adm-btn" data-act="gantikode" data-id="' + id + '">Ganti Kode</button>' +
        "</div></div>"
      );
    })
    .join("");
}

async function refresh() {
  const list = $("#gurList", root);
  try {
    await loadServers(); // untuk nama server dan pilihan server aktif
    const snap = await getDocs(collection(getMdb(), "teachers"));
    const out = [];
    snap.forEach((d) => {
      const x = d.data();
      out.push({
        id: d.id,
        namaDisplay: x.namaDisplay || "",
        serverId: String(x.serverId == null ? "" : x.serverId),
        aktif: x.aktif === true,
        iterasi: x.iterasi,
      });
    });
    out.sort((a, b) => a.id.localeCompare(b.id));
    teachers = out;
    renderList();
    setMsg($("#gurMsg", root), "");
  } catch (e) {
    list.innerHTML = "";
    setMsg($("#gurMsg", root), "Gagal memuat daftar guru: " + errorText(e), "error");
  }
}

function openCreate() {
  const card = $("#gurForm", root);
  const opts = activeServers()
    .map((s) => '<option value="' + esc(s.code) + '">' + esc(s.code + " - " + (s.data.nama || "tanpa nama")) + "</option>")
    .join("");
  card.style.display = "";
  card.innerHTML =
    "<h3>Tambah Guru</h3>" +
    '<div class="adm-warnbox">' + esc(ADMIN_NAME_WARNING) + "</div>" +
    '<div class="form-group"><label for="gurLogin">Nama login</label><input id="gurLogin" autocomplete="off" autocapitalize="off" spellcheck="false"></div>' +
    '<div class="form-group"><label for="gurDisplay">Nama tampilan (kosong = sama dengan nama login)</label><input id="gurDisplay" autocomplete="off"></div>' +
    '<div class="form-group"><label for="gurPw">Password (minimal ' + MIN_SECRET_LENGTH + ' karakter)</label><input id="gurPw" type="password" autocomplete="new-password"></div>' +
    '<div class="form-group"><label for="gurKode">Kode guru (minimal ' + MIN_SECRET_LENGTH + ' karakter)</label><input id="gurKode" type="password" autocomplete="new-password"></div>' +
    '<div class="form-group"><label for="gurServer">Server (tidak bisa diubah setelah guru dibuat)</label><select id="gurServer"><option value="">Pilih server aktif...</option>' + opts + "</select></div>" +
    '<div id="gurFormMsg" class="adm-msg"></div>' +
    '<div class="adm-actions"><button type="button" class="btn-primary adm-btn" data-act="create">Simpan Guru</button>' +
    '<button type="button" class="btn-outline adm-btn" data-act="cancelform">Batal</button></div>';
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeCreate() {
  const card = $("#gurForm", root);
  card.style.display = "none";
  card.innerHTML = ""; // membuang semua isian, termasuk password dan kode
}

async function doCreate() {
  const msg = $("#gurFormMsg", root);
  setMsg(msg, "");
  const input = {
    loginName: $("#gurLogin", root).value,
    displayName: $("#gurDisplay", root).value,
    password: $("#gurPw", root).value,
    kode: $("#gurKode", root).value,
    serverId: $("#gurServer", root).value,
  };
  const v = validateTeacherInput(input, serverSummaries());
  if (v.errors.length) return setMsg(msg, v.errors, "error");

  let docData;
  try {
    docData = await buildTeacherDoc({
      namaDisplay: v.namaDisplay,
      password: input.password,
      kode: input.kode,
      serverId: input.serverId,
    });
  } catch (e) {
    return setMsg(msg, "Gagal membuat hash: " + errorText(e), "error");
  }
  // Rahasia asli tidak diperlukan lagi.
  $("#gurPw", root).value = "";
  $("#gurKode", root).value = "";
  input.password = "";
  input.kode = "";

  const mdb = getMdb();
  const ref = doc(mdb, "teachers", v.docId);
  try {
    await runTransaction(mdb, async (tx) => {
      const snap = await tx.get(ref); // cek belum ada; jangan menimpa
      if (snap.exists()) throw new Error("EXISTS");
      tx.set(ref, docData);
    });
  } catch (e) {
    if (e && e.message === "EXISTS") {
      return setMsg(msg, "Nama login \"" + v.docId + "\" sudah dipakai guru lain. Guru yang ada tidak ditimpa; pilih nama lain. Isi password dan kode lagi.", "error");
    }
    return setMsg(msg, "Gagal menyimpan: " + errorText(e) + " Isi password dan kode lagi.", "error");
  }
  closeCreate();
  toast("Guru \"" + v.docId + "\" dibuat.");
  setMsg($("#gurMsg", root), "Guru dibuat. Sampaikan password dan kode lewat jalur terpisah yang aman; keduanya tidak akan ditampilkan lagi.", "ok");
  await refresh();
  setMsg($("#gurMsg", root), "Guru dibuat. Sampaikan password dan kode lewat jalur terpisah yang aman; keduanya tidak akan ditampilkan lagi.", "ok");
}

async function updateTeacher(id, mutate) {
  const mdb = getMdb();
  const ref = doc(mdb, "teachers", id);
  await runTransaction(mdb, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Guru sudah tidak ada di master. Muat ulang daftar.");
    const fields = await mutate(snap.data());
    tx.update(ref, fields); // tidak pernah menyertakan serverId
  });
}

async function doToggle(id) {
  const t = teachers.find((x) => x.id === id);
  if (!t) return;
  if (t.aktif) {
    const go = await confirmDialog({
      title: "Nonaktifkan guru?",
      message: ["Guru \"" + id + "\" tidak akan bisa masuk lagi sampai diaktifkan.", "Perangkat yang pernah login bisa masuk offline paling lama 7 hari dari login online terakhir."],
      confirmLabel: "Nonaktifkan",
      danger: true,
    });
    if (!go) return;
  }
  try {
    await updateTeacher(id, async () => ({ aktif: !t.aktif }));
    toast("Guru \"" + id + "\" " + (t.aktif ? "dinonaktifkan." : "diaktifkan."));
  } catch (e) {
    setMsg($("#gurMsg", root), "Gagal mengubah status: " + errorText(e), "error");
  }
  await refresh();
}

// kind: "pw" | "kode". Bila iterasi dokumen beda dari bawaan, kedua isian wajib.
async function doCredential(id, kind) {
  const t = teachers.find((x) => x.id === id);
  if (!t) return;
  const needBoth = Number(t.iterasi) !== PBKDF2_ITERATIONS;
  const showPw = kind === "pw" || needBoth;
  const showKode = kind === "kode" || needBoth;
  const html =
    (needBoth ? '<div class="adm-warnbox">Iterasi hash guru ini berbeda dari bawaan. Isi password baru DAN kode baru sekaligus; kedua pasang hash diganti.</div>' : "") +
    (showPw ? '<div class="form-group"><label for="mPw">Password baru (minimal ' + MIN_SECRET_LENGTH + " karakter)</label>" + '<input id="mPw" type="password" autocomplete="new-password"></div>' : "") +
    (showKode ? '<div class="form-group"><label for="mKode">Kode baru (minimal ' + MIN_SECRET_LENGTH + " karakter)</label>" + '<input id="mKode" type="password" autocomplete="new-password"></div>' : "");
  const res = await showModal({
    title: (kind === "pw" ? "Reset password: " : "Ganti kode: ") + id,
    html,
    actions: [
      { id: "cancel", label: "Batal", cls: "btn-outline" },
      { id: "save", label: "Simpan", cls: "btn-primary" },
    ],
    onSubmit: async (act, ov) => {
      const pwEl = ov.querySelector("#mPw");
      const kEl = ov.querySelector("#mKode");
      const password = pwEl ? pwEl.value : "";
      const kode = kEl ? kEl.value : "";
      try {
        await updateTeacher(id, (existing) => buildCredentialUpdate(existing, { password, kode }));
      } catch (e) {
        return { error: errorText(e) };
      } finally {
        if (pwEl) pwEl.value = "";
        if (kEl) kEl.value = "";
      }
      return { value: "done" };
    },
  });
  if (res === "done") {
    toast(kind === "pw" ? "Password diganti." : "Kode diganti.");
    setMsg($("#gurMsg", root), "Tersimpan. Sampaikan nilai baru lewat jalur aman; tidak ditampilkan lagi.", "ok");
  }
}

export async function mount(el) {
  root = el;
  root.innerHTML =
    '<div class="adm-head"><h2 class="page-title">Guru</h2>' +
    '<button type="button" class="btn-primary adm-btn" data-act="new">Tambah Guru</button></div>' +
    '<div class="adm-warnbox">' + esc(ADMIN_NAME_WARNING) + "</div>" +
    '<div id="gurMsg" class="adm-msg"></div>' +
    '<div id="gurForm" class="card adm-card" style="display:none;"></div>' +
    '<div id="gurList" class="adm-list"><div class="loading">Memuat daftar guru...</div></div>';
  root.addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-act]");
    if (!b || busy) return;
    const act = b.dataset.act;
    const id = b.dataset.id;
    if (act === "new") return openCreate();
    if (act === "cancelform") return closeCreate();
    busy = true;
    try {
      if (act === "create") await doCreate();
      else if (act === "toggle") await doToggle(id);
      else if (act === "resetpw") await doCredential(id, "pw");
      else if (act === "gantikode") await doCredential(id, "kode");
    } finally {
      busy = false;
    }
  });
  await refresh();
}

export async function onShow() {
  await refresh();
}
