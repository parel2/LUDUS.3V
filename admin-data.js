// LUDUS — Menu Lihat Data panel admin (Tahap 3B). BACA SAJA.
//
// Menelusuri isi satu server data (yang sedang disambungkan) per koleksi:
// users, modules, modul_draft, esai_jawaban. Tidak ada tulis, ubah, atau hapus.
// Nilai kolom kredensial (hash, salt, password, kode, token, apiKey) diganti
// penanda SEBELUM disimpan di memori halaman (admin-logic.js::redactValue),
// sehingga tidak pernah tampil dan tidak pernah dipegang panel.
// Satu server pada satu waktu; berpindah server memuat ulang halaman (Risiko #7).
import {
  collection,
  getDocs,
  getCountFromServer,
  query,
  where,
  limit,
  startAfter,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { esc, $, setMsg, errorText } from "./admin-ui.js";
import { getConnection } from "./admin-shared.js";
import { redactValue, summarizeDoc } from "./admin-logic.js";

const COLLECTIONS = [
  { id: "users", label: "users (siswa dan guru lama)" },
  { id: "modules", label: "modules (modul)" },
  { id: "modul_draft", label: "modul_draft (draf modul)" },
  { id: "esai_jawaban", label: "esai_jawaban (jawaban esai)" },
];
const PAGE_SIZE = 25;
const PREVIEW_FIELDS = 6;
const MAX_JSON_CHARS = 20000;

let root = null;
let busy = false;
let renderedFor = null; // kode server saat terakhir render, atau null
let cur = null; // { col, last, done, list: [{ id, data }] } (data sudah disamarkan)

function render() {
  const c = getConnection();
  renderedFor = c ? c.code : null;
  cur = null;
  if (!c) {
    root.innerHTML =
      '<div class="adm-head"><h2 class="page-title">Lihat Data</h2></div>' +
      '<div class="adm-warnbox">Pilih server data di bilah atas lalu tekan Sambungkan untuk melihat isinya.</div>';
    return;
  }
  const opts = COLLECTIONS.map((x) => '<option value="' + esc(x.id) + '">' + esc(x.label) + "</option>").join("");
  root.innerHTML =
    '<div class="adm-head"><h2 class="page-title">Data server ' + esc(c.code) + "</h2></div>" +
    '<div class="adm-warnbox">Hanya baca. Kolom berisi hash, salt, password, kode, token, atau apiKey disembunyikan. Admin tidak mengubah, menyalin, atau memindah data dari sini.</div>' +
    '<div class="card adm-card"><h3>Jumlah dokumen</h3>' +
    '<div class="adm-sub">Dihitung langsung di server (tanpa mengunduh dokumen).</div>' +
    '<div id="datCountMsg" class="adm-msg"></div>' +
    '<div id="datCounts" class="adm-kv"></div>' +
    '<div class="adm-actions"><button type="button" class="btn-outline adm-btn" data-act="count">Hitung</button></div></div>' +
    '<div class="card adm-card"><h3>Telusuri koleksi</h3>' +
    '<div class="form-group"><label for="datCol">Koleksi</label><select id="datCol">' + opts + "</select></div>" +
    '<div id="datMsg" class="adm-msg"></div>' +
    '<div class="adm-actions"><button type="button" class="btn-primary adm-btn" data-act="load">Tampilkan</button></div>' +
    '<div id="datList" class="adm-list"></div>' +
    '<div class="adm-actions" id="datMoreBox" style="display:none;"><button type="button" class="btn-outline adm-btn" data-act="more">Muat berikutnya</button></div></div>';
}

async function countOf(q) {
  const r = await getCountFromServer(q);
  return r.data().count;
}

async function doCount() {
  const c = getConnection();
  const db = c.fc.db;
  const msg = $("#datCountMsg", root);
  const out = $("#datCounts", root);
  setMsg(msg, "");
  out.textContent = "Menghitung...";
  try {
    const lines = [];
    for (const col of COLLECTIONS) {
      const total = await countOf(collection(db, col.id));
      let line = col.id + ": " + total;
      if (col.id === "users") {
        const siswa = await countOf(query(collection(db, "users"), where("role", "==", "siswa")));
        const guru = await countOf(query(collection(db, "users"), where("role", "==", "guru")));
        line += " (siswa " + siswa + ", guru lama " + guru + ")";
      }
      lines.push(line);
    }
    out.innerHTML = lines.map((l) => "<div>" + esc(l) + "</div>").join("");
  } catch (e) {
    out.textContent = "";
    setMsg(msg, "Gagal menghitung: " + errorText(e), "error");
  }
}

function rowHtml(item, index) {
  const rows = summarizeDoc(item.data);
  const shown = rows
    .slice(0, PREVIEW_FIELDS)
    .map((r) => "<b>" + esc(r.key) + "</b>: " + esc(r.text))
    .join(" | ");
  const more = rows.length > PREVIEW_FIELDS ? " | (+" + (rows.length - PREVIEW_FIELDS) + " field lain)" : "";
  return (
    '<div class="adm-row"><div class="adm-row-main"><strong>' + esc(item.id) + "</strong>" +
    '<div class="adm-kv">' + (shown || "(dokumen kosong)") + esc(more) + "</div></div>" +
    '<div class="adm-row-actions"><button type="button" class="btn-outline adm-btn" data-act="detail" data-i="' + index + '">Detail</button></div></div>'
  );
}

async function loadPage(reset) {
  const c = getConnection();
  const msg = $("#datMsg", root);
  const list = $("#datList", root);
  const moreBox = $("#datMoreBox", root);
  setMsg(msg, "");
  if (reset) {
    cur = { col: $("#datCol", root).value, last: null, done: false, list: [] };
    list.innerHTML = "";
    moreBox.style.display = "none";
  }
  if (!cur || cur.done) return;
  try {
    const ref = collection(c.fc.db, cur.col);
    const q = cur.last ? query(ref, startAfter(cur.last), limit(PAGE_SIZE)) : query(ref, limit(PAGE_SIZE));
    const snap = await getDocs(q);
    const start = cur.list.length;
    let html = "";
    snap.forEach((d) => {
      // Disamarkan SEKARANG; data asli tidak disimpan.
      const item = { id: d.id, data: redactValue(d.data()) };
      cur.list.push(item);
      html += rowHtml(item, cur.list.length - 1);
    });
    list.insertAdjacentHTML("beforeend", html);
    if (snap.size) cur.last = snap.docs[snap.docs.length - 1];
    cur.done = snap.size < PAGE_SIZE;
    moreBox.style.display = cur.done ? "none" : "";
    if (!cur.list.length) {
      setMsg(msg, "Koleksi " + cur.col + " kosong di server " + c.code + ".", "warn");
    } else if (cur.done && snap.size === 0 && start > 0) {
      setMsg(msg, "Sudah sampai akhir.", "ok");
    }
  } catch (e) {
    setMsg(msg, "Gagal memuat: " + errorText(e), "error");
  }
}

function toggleDetail(btn) {
  const row = btn.closest(".adm-row");
  if (!row) return;
  const open = row.querySelector(".adm-pre");
  if (open) {
    open.remove();
    btn.textContent = "Detail";
    return;
  }
  const item = cur && cur.list[Number(btn.dataset.i)];
  if (!item) return;
  let text;
  try {
    text = JSON.stringify(item.data, null, 2);
  } catch (e) {
    text = "(isi tidak dapat ditampilkan)";
  }
  if (text.length > MAX_JSON_CHARS) text = text.slice(0, MAX_JSON_CHARS) + "\n... (dipotong)";
  const pre = document.createElement("pre");
  pre.className = "adm-pre";
  pre.textContent = text; // textContent, bukan innerHTML
  row.querySelector(".adm-row-main").appendChild(pre);
  btn.textContent = "Tutup";
}

export async function mount(el) {
  root = el;
  render();
  root.addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "detail") return toggleDetail(b);
    if (busy) return;
    busy = true;
    b.disabled = true;
    try {
      if (act === "count") await doCount();
      else if (act === "load") await loadPage(true);
      else if (act === "more") await loadPage(false);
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
  const c = getConnection();
  const code = c ? c.code : null;
  if (code !== renderedFor) render(); // pertahankan daftar bila sambungan tidak berubah
}
