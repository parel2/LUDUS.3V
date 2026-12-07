// LUDUS — Kerangka panel admin (Tahap 3B): tab, bilah server data, pemuatan menu.
// Dimuat lewat import() dinamis oleh admin.js hanya setelah sesi admin terbukti.
import { esc, $, toast, errorText } from "./admin-ui.js";
import {
  initShared,
  loadServers,
  activeServers,
  connectDataServer,
  getConnection,
  getPendingServerCode,
  clearPendingServer,
} from "./admin-shared.js";

// needsData: menu butuh koneksi ke satu server data (bilah server tampil).
const TABS = [
  { id: "server", label: "Server", needsData: false, load: () => import("./admin-server.js") },
  { id: "guru", label: "Guru", needsData: false, load: () => import("./admin-guru.js") },
  { id: "siswa", label: "Siswa", needsData: true, load: () => import("./admin-siswa.js") },
  { id: "data", label: "Lihat Data", needsData: true, load: () => import("./admin-data.js") },
];

const mounted = {};
const mounting = {};
let current = null;

function renderDataBar() {
  const bar = $("#admDataBar");
  const conn = getConnection();
  const opts = activeServers()
    .map((s) => '<option value="' + esc(s.code) + '"' + (conn && conn.code === s.code ? " selected" : "") + ">" + esc(s.code + " - " + (s.data.nama || "tanpa nama")) + "</option>")
    .join("");
  bar.innerHTML =
    '<label for="admDataSel" style="margin:0;">Server data</label>' +
    '<select id="admDataSel"><option value="">Pilih server...</option>' + opts + "</select>" +
    '<button type="button" class="btn-primary adm-btn" id="admDataGo">Sambungkan</button>' +
    '<div class="adm-sub" id="admDataStatus" style="flex-basis:100%;"></div>';
  updateDataStatus();
  $("#admDataGo").addEventListener("click", async () => {
    const code = $("#admDataSel").value;
    if (!code) return toast("Pilih server dulu.");
    const c = getConnection();
    if (c && c.code !== code) {
      $("#admDataStatus").textContent = "Berpindah server: halaman dimuat ulang agar sambungan server lama dilepas...";
    }
    try {
      const r = await connectDataServer(code);
      if (r === "reload") return;
      updateDataStatus();
      notifyConnection();
    } catch (e) {
      $("#admDataStatus").textContent = errorText(e);
    }
  });
}

function updateDataStatus() {
  const el = $("#admDataStatus");
  if (!el) return;
  const c = getConnection();
  el.textContent = c
    ? "Tersambung ke server " + c.code + " (" + c.nama + ", project " + c.config.projectId + "). Satu server pada satu waktu; berpindah memuat ulang halaman."
    : "Belum tersambung ke server data. Pilih server lalu tekan Sambungkan.";
}

function notifyConnection() {
  const m = current && mounted[current];
  if (m && m.onConnectionChange) m.onConnectionChange();
}

// Memasang menu sekali saja. Bila dua perpindahan tab cepat terjadi bersamaan,
// keduanya menunggu pemasangan yang sama (tidak dipasang ganda). Menu dianggap
// terpasang hanya setelah mount() selesai tanpa galat.
async function ensureMounted(tab) {
  if (mounted[tab.id]) return false;
  if (!mounting[tab.id]) {
    mounting[tab.id] = (async () => {
      const mod = await tab.load();
      await mod.mount($("#adm-" + tab.id));
      mounted[tab.id] = mod;
    })().finally(() => {
      delete mounting[tab.id];
    });
  }
  await mounting[tab.id];
  return true;
}

async function showTab(id) {
  const tab = TABS.find((t) => t.id === id) || TABS[0];
  current = tab.id;
  document.querySelectorAll("#admTabs .nav-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab.id));
  document.querySelectorAll("#admPanes .tab-content").forEach((p) => p.classList.toggle("active", p.id === "adm-" + tab.id));
  $("#admDataBar").style.display = tab.needsData ? "" : "none";
  if (tab.needsData) renderDataBar();
  const justMounted = await ensureMounted(tab);
  if (!justMounted && mounted[tab.id] && mounted[tab.id].onShow) {
    await mounted[tab.id].onShow();
  }
}

export async function startPanel({ master, onDenied }) {
  initShared(master);
  try {
    // list servers hanya diizinkan Rules untuk admin: ini bukti nyata bahwa
    // sesi Auth ini memang diterima Rules master.
    await loadServers();
  } catch (e) {
    if (e && e.code === "permission-denied") {
      onDenied();
      return;
    }
    throw e;
  }

  // Sambung ulang setelah reload karena berpindah server.
  const pending = getPendingServerCode();
  if (pending) {
    try {
      await connectDataServer(pending);
    } catch (e) {
      console.warn("Gagal menyambung ulang server data:", e);
      clearPendingServer();
    }
  }

  $("#admTabs").innerHTML = TABS.map((t) => '<button type="button" class="nav-tab" data-tab="' + t.id + '">' + esc(t.label) + "</button>").join("");
  $("#admPanes").innerHTML = TABS.map((t) => '<div class="tab-content" id="adm-' + t.id + '"></div>').join("");
  $("#admTabs").addEventListener("click", (ev) => {
    const b = ev.target.closest(".nav-tab");
    if (!b) return;
    window.location.hash = b.dataset.tab; // hanya nama menu
  });
  window.addEventListener("hashchange", () => showTab(window.location.hash.slice(1)).catch(onTabError));
  await showTab(window.location.hash.slice(1));
}

function onTabError(e) {
  console.error("Gagal memuat menu:", e);
  toast(errorText(e));
}
