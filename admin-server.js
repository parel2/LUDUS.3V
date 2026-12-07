// LUDUS — Menu Server panel admin (Tahap 3B).
//
// Daftar, tambah, ubah server di master (koleksi servers; id dokumen = kode 2
// digit; field nama, config, aktif). Kode tidak bisa diubah. Penulisan hanya
// berhasil karena sesi Auth admin sesuai Rules master.
import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  query,
  limit,
  runTransaction,
  terminate,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { esc, $, setMsg, toast, confirmDialog, errorText } from "./admin-ui.js";
import { getMdb, loadServers, getServers } from "./admin-shared.js";
import { masterConfig, MASTER_PROJECT_ID } from "./master-config.js";
import { server1Config } from "./server-1-config.js";
import {
  parseConfigJson,
  checkServerConfig,
  validateServerMeta,
  suggestNextCode,
  CONFIG_KEYS,
} from "./admin-logic.js";

let root = null;
let editing = null; // kode server yang sedang diubah, atau null (tambah baru)
let busy = false;

function knownConfig(c) {
  const out = {};
  CONFIG_KEYS.forEach((k) => {
    if (c && typeof c[k] === "string" && c[k] !== "") out[k] = c[k];
  });
  return out;
}

function renderList() {
  const list = $("#srvList", root);
  const servers = getServers();
  if (!servers.length) {
    list.innerHTML = '<div class="empty-state">Belum ada server terdaftar di master.</div>';
    return;
  }
  list.innerHTML = servers
    .map((s) => {
      const aktif = s.data.aktif === true;
      const pid = s.data.config && s.data.config.projectId;
      return (
        '<div class="adm-row"><div class="adm-row-main"><strong>' + esc(s.code) + "</strong> " +
        esc(s.data.nama || "(tanpa nama)") +
        '<span class="adm-pill ' + (aktif ? "on" : "off") + '">' + (aktif ? "Aktif" : "Nonaktif") + "</span>" +
        '<div class="adm-sub">' + (pid ? "projectId: " + esc(pid) : "config belum lengkap") + "</div></div>" +
        '<div class="adm-row-actions"><button type="button" class="btn-outline adm-btn" data-act="edit" data-code="' + esc(s.code) + '">Ubah</button></div></div>'
      );
    })
    .join("");
}

function openForm(code) {
  editing = code;
  const s = code ? getServers().find((x) => x.code === code) : null;
  const card = $("#srvForm", root);
  card.style.display = "";
  card.innerHTML =
    "<h3>" + (code ? "Ubah Server " + esc(code) : "Tambah Server") + "</h3>" +
    '<div class="form-group"><label for="srvCode">Kode server (2 digit)</label>' +
    '<input id="srvCode" inputmode="numeric" maxlength="2" autocomplete="off"' + (code ? " disabled" : "") + ">" +
    '<div class="adm-sub">Kode dipakai sebagai id dokumen dan tidak bisa diubah setelah dibuat.</div></div>' +
    '<div class="form-group"><label for="srvNama">Nama server</label><input id="srvNama" maxlength="60" autocomplete="off"></div>' +
    '<div class="form-group"><label for="srvConfig">Config Firebase (JSON)</label>' +
    '<textarea id="srvConfig" rows="9" spellcheck="false" autocomplete="off" placeholder=\'{"apiKey": "...", "authDomain": "...", "projectId": "...", "storageBucket": "...", "messagingSenderId": "...", "appId": "..."}\'></textarea>' +
    '<div class="adm-sub">Wajib: apiKey, projectId, appId. Field lain yang tidak dikenal diabaikan.</div></div>' +
    '<div class="form-group"><label for="srvAktif">Status</label><select id="srvAktif"><option value="1">Aktif</option><option value="0">Nonaktif</option></select></div>' +
    '<div id="srvFormMsg" class="adm-msg"></div><div id="srvTestMsg" class="adm-msg"></div>' +
    '<div class="adm-actions">' +
    '<button type="button" class="btn-outline adm-btn" data-act="test">Uji Koneksi</button>' +
    '<button type="button" class="btn-primary adm-btn" data-act="save">Simpan</button>' +
    '<button type="button" class="btn-outline adm-btn" data-act="cancel">Batal</button></div>';
  $("#srvCode", root).value = code || suggestNextCode(getServers().map((x) => x.code));
  $("#srvNama", root).value = s ? s.data.nama || "" : "";
  $("#srvConfig", root).value = s ? JSON.stringify(knownConfig(s.data.config), null, 2) : "";
  $("#srvAktif", root).value = s && s.data.aktif !== true ? "0" : "1";
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeForm() {
  editing = null;
  const card = $("#srvForm", root);
  card.style.display = "none";
  card.innerHTML = "";
}

// Membaca dan memeriksa isian. Mengembalikan { ok, code, nama, clean, aktif, warnings } atau { ok:false, errors }.
function readForm() {
  const code = editing || $("#srvCode", root).value.trim();
  const nama = $("#srvNama", root).value.trim();
  const aktif = $("#srvAktif", root).value === "1";
  const errors = validateServerMeta({ code, nama });
  const parsed = parseConfigJson($("#srvConfig", root).value);
  let clean = null;
  let warnings = [];
  if (parsed.error) {
    errors.push(parsed.error);
  } else {
    const chk = checkServerConfig(parsed.config, {
      masterProjectId: MASTER_PROJECT_ID,
      masterAppId: masterConfig.appId,
      server1ProjectId: server1Config.projectId,
      code,
      others: getServers().map((s) => ({ code: s.code, projectId: s.data.config && s.data.config.projectId })),
    });
    errors.push(...chk.errors);
    clean = chk.clean;
    warnings = chk.warnings;
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, code, nama, clean, aktif, warnings };
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("TIMEOUT")), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}

// Uji koneksi: app Firebase SEMENTARA bernama unik, ditutup (terminate + deleteApp)
// setelah uji. Tidak menyentuh app lain, master, localStorage, atau dokumen apa pun.
async function testConnection(clean) {
  const name = "uji-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  let app = null;
  let tdb = null;
  try {
    app = initializeApp(clean, name);
    tdb = getFirestore(app);
    await withTimeout(getDocs(query(collection(tdb, "users"), limit(1))), 12000);
    return { ok: true, text: "Terhubung ke project " + clean.projectId + " dan Rules data mengizinkan baca." };
  } catch (e) {
    if (e && e.code === "permission-denied") {
      return { ok: false, text: "Terhubung ke project " + clean.projectId + ", tetapi Rules data menolak baca. Publikasikan firestore.rules di server itu (HANDOFF Risiko #12)." };
    }
    return { ok: false, text: "Gagal terhubung: " + errorText(e) };
  } finally {
    try {
      if (tdb) await terminate(tdb);
    } catch (e) {
      /* abaikan */
    }
    try {
      if (app) await deleteApp(app);
    } catch (e) {
      /* abaikan */
    }
  }
}

async function doTest() {
  const formMsg = $("#srvFormMsg", root);
  const testMsg = $("#srvTestMsg", root);
  setMsg(formMsg, "");
  const r = readForm();
  if (!r.ok) return setMsg(formMsg, r.errors, "error");
  setMsg(testMsg, "Menguji koneksi (maksimal 12 detik)...", "warn");
  const res = await testConnection(r.clean);
  setMsg(testMsg, res.text, res.ok ? "ok" : "error");
}

async function doSave() {
  const formMsg = $("#srvFormMsg", root);
  setMsg(formMsg, "");
  const r = readForm();
  if (!r.ok) return setMsg(formMsg, r.errors, "error");

  if (r.warnings.length) {
    const go = await confirmDialog({
      title: "Periksa dulu",
      message: r.warnings,
      confirmLabel: "Tetap simpan",
    });
    if (!go) return;
  }
  if (editing) {
    const before = getServers().find((x) => x.code === editing);
    if (before && before.data.aktif === true && !r.aktif) {
      const go = await confirmDialog({
        title: "Nonaktifkan server " + editing + "?",
        message: "Guru di server ini tidak akan bisa masuk selama server nonaktif.",
        confirmLabel: "Nonaktifkan",
        danger: true,
      });
      if (!go) return;
    }
  }

  const mdb = getMdb();
  const ref = doc(mdb, "servers", r.code);
  const payload = { nama: r.nama, config: r.clean, aktif: r.aktif };
  try {
    await runTransaction(mdb, async (tx) => {
      const snap = await tx.get(ref);
      if (editing) {
        if (!snap.exists()) throw new Error("NOT_FOUND");
        tx.update(ref, payload);
      } else {
        // Server baru TIDAK boleh menimpa dokumen yang sudah ada.
        if (snap.exists()) throw new Error("EXISTS");
        tx.set(ref, payload);
      }
    });
  } catch (e) {
    if (e && e.message === "EXISTS") {
      return setMsg(formMsg, "Kode " + r.code + " sudah dipakai server lain. Pilih kode lain; server yang ada tidak ditimpa.", "error");
    }
    if (e && e.message === "NOT_FOUND") {
      return setMsg(formMsg, "Server " + r.code + " sudah tidak ada di master. Muat ulang daftar.", "error");
    }
    return setMsg(formMsg, "Gagal menyimpan: " + errorText(e), "error");
  }
  toast(editing ? "Server " + r.code + " diperbarui." : "Server " + r.code + " dibuat.");
  closeForm();
  await refresh();
}

async function refresh() {
  const list = $("#srvList", root);
  try {
    await loadServers();
    renderList();
  } catch (e) {
    list.innerHTML = "";
    setMsg($("#srvMsg", root), "Gagal memuat daftar server: " + errorText(e), "error");
  }
}

export async function mount(el) {
  root = el;
  root.innerHTML =
    '<div class="adm-head"><h2 class="page-title">Server</h2>' +
    '<button type="button" class="btn-primary adm-btn" data-act="new">Tambah Server</button></div>' +
    '<div id="srvMsg" class="adm-msg"></div>' +
    '<div id="srvForm" class="card adm-card" style="display:none;"></div>' +
    '<div id="srvList" class="adm-list"></div>';
  root.addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-act]");
    if (!b || busy) return;
    const act = b.dataset.act;
    if (act === "new") return openForm(null);
    if (act === "edit") return openForm(b.dataset.code);
    if (act === "cancel") return closeForm();
    if (act === "test" || act === "save") {
      busy = true;
      root.querySelectorAll("#srvForm button").forEach((x) => (x.disabled = true));
      try {
        await (act === "test" ? doTest() : doSave());
      } finally {
        busy = false;
        root.querySelectorAll("#srvForm button").forEach((x) => (x.disabled = false));
      }
    }
  });
  renderList();
}

export async function onShow() {
  await refresh();
}
