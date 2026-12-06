// LUDUS — Versi 2.2 (export nilai ke Excel) — FILE BARU
//
// Membuat rekap nilai siswa dalam file .xlsx, langsung di browser guru
// (tidak ada data yang dikirim ke server lain).
//
// Cara hitung SAMA dengan Dashboard Guru:
//   - Modul dengan judul sama (termasuk "[Pengulangan]" / remidi) dikelompokkan.
//   - Nilai kelompok = rata-rata nilai modul di kelompok itu.
//   - Kelompok yang masih ada esai belum dinilai ditulis "Menunggu".
//   - Nilai Akhir = rata-rata nilai kelompok yang sudah selesai dinilai.
//
// Isi file:
//   Sheet "Kelas N"  : satu baris per siswa, satu kolom per modul, Nilai Akhir,
//                      lalu baris rata-rata kelas.
//   Sheet "Detail"   : satu baris per modul yang dikerjakan (bisa difilter / dibuat pivot).
//   Sheet "Info"     : cakupan, periode, waktu ekspor, dan catatan perhitungan.

import { normalizeTitle, isRemedial, stripRemedialPrefix } from "./module-normalize.js";

const EXCELJS_URL = "https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js";
const MENUNGGU = "Menunggu";
const DATE_FMT = "dd/mm/yyyy hh:mm";

// ---------- Memuat pustaka Excel (hanya saat dibutuhkan) ----------
let excelJsPromise = null;
export function loadExcelJS() {
  if (typeof window !== "undefined" && window.ExcelJS) return Promise.resolve(window.ExcelJS);
  if (excelJsPromise) return excelJsPromise;
  excelJsPromise = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = EXCELJS_URL;
    s.onload = () => {
      if (window.ExcelJS) resolve(window.ExcelJS);
      else reject(new Error("Pustaka Excel gagal dimuat."));
    };
    s.onerror = () => reject(new Error("Pustaka Excel gagal dimuat. Periksa koneksi internet lalu coba lagi."));
    document.head.appendChild(s);
  }).catch((err) => {
    excelJsPromise = null; // boleh dicoba lagi
    throw err;
  });
  return excelJsPromise;
}

// ---------- Utilitas ----------
const nameOf = (s) => s.namaDisplay || s.nama || "";

function pad2(n) { return String(n).padStart(2, "0"); }

function formatDateOnly(ts) {
  const d = new Date(ts);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function formatDateTime(ts) {
  const d = new Date(ts);
  return `${formatDateOnly(ts)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

// ExcelJS menyimpan Date sebagai UTC. Digeser supaya Excel menampilkan jam lokal guru.
function toExcelDate(ts) {
  const d = new Date(ts);
  return new Date(ts - d.getTimezoneOffset() * 60000);
}

function startOfDay(str) {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
}

function endOfDay(str) {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

// dari / sampai berformat "YYYY-MM-DD" (dari <input type="date">), boleh kosong.
export function parsePeriod(dari, sampai) {
  const from = startOfDay(dari);
  const to = endOfDay(sampai);
  if (from != null && to != null && from > to) {
    throw new Error("Tanggal \"Dari\" tidak boleh setelah tanggal \"Sampai\".");
  }
  return { from, to };
}

function describePeriod(period) {
  if (period.from == null && period.to == null) return "Semua waktu";
  if (period.from != null && period.to != null) return `${formatDateOnly(period.from)} s/d ${formatDateOnly(period.to)}`;
  if (period.from != null) return `Mulai ${formatDateOnly(period.from)}`;
  return `Sampai ${formatDateOnly(period.to)}`;
}

function inPeriod(entry, period) {
  if (period.from == null && period.to == null) return true;
  const t = Number(entry.completedAt);
  if (!t) return false;
  if (period.from != null && t < period.from) return false;
  if (period.to != null && t > period.to) return false;
  return true;
}

// Satu entri per modul (yang terbaru), hanya yang masuk periode.
function latestEntries(progress, period) {
  const byModule = new Map();
  (Array.isArray(progress) ? progress : []).forEach((e) => {
    if (!e || !e.moduleId) return;
    if (!inPeriod(e, period)) return;
    byModule.set(e.moduleId, e); // yang belakangan menimpa
  });
  return [...byModule.values()];
}

function average(nums) {
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
}

function sortStudents(list) {
  return [...list].sort(
    (a, b) =>
      Number(a.kelas) - Number(b.kelas) ||
      nameOf(a).localeCompare(nameOf(b), "id", { sensitivity: "base" })
  );
}

// ---------- Memilih siswa sesuai cakupan ----------
// scope: "siswa" (pakai studentId) | "kelas" (pakai kelas) | "semua"
export function selectStudents(students, { scope, kelas, studentId }) {
  let list = students || [];
  if (scope === "siswa") list = list.filter((s) => s.id === studentId);
  else if (scope === "kelas") list = list.filter((s) => String(s.kelas) === String(kelas));
  return sortStudents(list);
}

// ---------- Menghitung rekap satu kelas ----------
function collectClass(kelas, students, modules, period) {
  const moduleById = new Map(modules.map((m) => [m.id, m]));
  const classModules = modules
    .filter((m) => String(m.kelas) === String(kelas))
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

  const groups = new Map(); // normalizedTitle -> { key, title, hasMain }
  function groupFor(title) {
    const key = normalizeTitle(title);
    let g = groups.get(key);
    if (!g) {
      g = { key, title: stripRemedialPrefix(title) || title || "Tanpa Judul", hasMain: !isRemedial(title) };
      groups.set(key, g);
    } else if (!g.hasMain && !isRemedial(title)) {
      g.title = stripRemedialPrefix(title) || g.title;
      g.hasMain = true;
    }
    return g;
  }
  classModules.forEach((m) => groupFor(m.judul));

  const detail = [];
  const rows = students.map((s) => {
    const entries = latestEntries(s.progress, period);
    const perGroup = new Map(); // key -> { scores: [], pending: n }
    let menunggu = 0;
    let last = null;

    entries.forEach((e) => {
      const mod = moduleById.get(e.moduleId);
      const fullTitle = (mod && mod.judul) || e.moduleTitle || "Tanpa Judul";
      const g = groupFor(fullTitle);
      const isPending = e.status === "menunggu_dinilai";
      const slot = perGroup.get(g.key) || { scores: [], pending: 0 };
      if (isPending) {
        slot.pending++;
        menunggu++;
      } else {
        slot.scores.push(Number(e.score) || 0);
      }
      perGroup.set(g.key, slot);

      const t = Number(e.completedAt) || null;
      if (t && (last == null || t > last)) last = t;

      detail.push({
        nama: nameOf(s),
        kelas: String(s.kelas),
        modul: fullTitle,
        remidi: isRemedial(fullTitle),
        nilai: isPending ? null : Number(e.score) || 0,
        status: isPending ? "Menunggu dinilai" : "Selesai",
        benar: Number(e.correctCount) || 0,
        dinilaiOtomatis: Number(e.totalGraded) || 0,
        esaiMenunggu: Number(e.pendingCount) || 0,
        totalSoal: Number(e.totalQuestions) || 0,
        selesai: t,
      });
    });

    // Nilai per kelompok modul: angka, "Menunggu", atau kosong (belum dikerjakan).
    const values = new Map();
    const finishedAverages = [];
    perGroup.forEach((slot, key) => {
      if (slot.pending > 0) {
        values.set(key, MENUNGGU);
      } else {
        const avg = Math.round(average(slot.scores));
        values.set(key, avg);
        finishedAverages.push(avg);
      }
    });
    const finalAvg = finishedAverages.length ? Math.round(average(finishedAverages)) : null;

    return { student: s, values, final: finalAvg, dikerjakan: perGroup.size, menunggu, last };
  });

  return { kelas: String(kelas), groups: [...groups.values()], rows, detail };
}

// ---------- Gaya lembar ----------
const HEADER_FILL = { type: "pattern", pattern: "solid", fgColor: { argb: "FF6C5CE7" } };
const PENDING_FILL = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
const AVG_FILL = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF1EFFD" } };
const BORDER = {
  top: { style: "thin", color: { argb: "FFD9D6E8" } },
  left: { style: "thin", color: { argb: "FFD9D6E8" } },
  bottom: { style: "thin", color: { argb: "FFD9D6E8" } },
  right: { style: "thin", color: { argb: "FFD9D6E8" } },
};

function styleHeader(ws, colCount) {
  const row = ws.getRow(1);
  row.height = 34;
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = HEADER_FILL;
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = BORDER;
  }
}

function styleBodyRow(row, colCount, centerFrom) {
  for (let c = 1; c <= colCount; c++) {
    const cell = row.getCell(c);
    cell.border = BORDER;
    cell.alignment = {
      vertical: "middle",
      horizontal: c >= centerFrom || c === 1 ? "center" : "left",
      wrapText: false,
    };
  }
}

// ---------- Sheet per kelas ----------
function addClassSheet(wb, data, { single }) {
  const ws = wb.addWorksheet(`Kelas ${data.kelas}`, {
    views: [{ state: "frozen", xSplit: 3, ySplit: 1 }],
  });

  const groupCount = data.groups.length;
  const header = [
    "No", "Nama Siswa", "Kelas",
    ...data.groups.map((g) => g.title),
    "Nilai Akhir", "Modul Dikerjakan", "Esai Menunggu", "Terakhir Diselesaikan",
  ];
  const colCount = header.length;
  ws.addRow(header);
  styleHeader(ws, colCount);

  ws.getColumn(1).width = 6;
  ws.getColumn(2).width = 30;
  ws.getColumn(3).width = 8;
  for (let i = 0; i < groupCount; i++) ws.getColumn(4 + i).width = 16;
  const finalCol = 4 + groupCount;
  ws.getColumn(finalCol).width = 13;
  ws.getColumn(finalCol + 1).width = 12;
  ws.getColumn(finalCol + 2).width = 12;
  ws.getColumn(finalCol + 3).width = 20;

  data.rows.forEach((r, idx) => {
    const groupVals = data.groups.map((g) => (r.values.has(g.key) ? r.values.get(g.key) : null));
    const row = ws.addRow([
      idx + 1,
      nameOf(r.student),
      Number(r.student.kelas),
      ...groupVals,
      r.final,
      r.dikerjakan,
      r.menunggu,
      r.last ? toExcelDate(r.last) : null,
    ]);
    styleBodyRow(row, colCount, 3);
    row.getCell(2).alignment = { vertical: "middle", horizontal: "left" };
    row.getCell(finalCol).font = { bold: true };
    row.getCell(finalCol + 3).numFmt = DATE_FMT;
    groupVals.forEach((v, i) => {
      if (v === MENUNGGU) row.getCell(4 + i).fill = PENDING_FILL;
    });
  });

  // Rata-rata kelas (hanya kalau lebih dari satu siswa)
  if (!single && data.rows.length > 1) {
    const avgOf = (vals) => {
      const nums = vals.filter((v) => typeof v === "number");
      return nums.length ? Math.round(average(nums) * 10) / 10 : null;
    };
    const avgVals = data.groups.map((g) => avgOf(data.rows.map((r) => r.values.get(g.key))));
    const row = ws.addRow([
      "", "Rata-rata kelas", "",
      ...avgVals,
      avgOf(data.rows.map((r) => r.final)),
      "", "", "",
    ]);
    styleBodyRow(row, colCount, 3);
    row.getCell(2).alignment = { vertical: "middle", horizontal: "left" };
    for (let c = 1; c <= colCount; c++) {
      row.getCell(c).font = { bold: true };
      row.getCell(c).fill = AVG_FILL;
    }
    for (let i = 0; i < groupCount + 1; i++) row.getCell(4 + i).numFmt = "0.0";
  }

  return ws;
}

// ---------- Sheet detail ----------
function addDetailSheet(wb, allDetail) {
  const ws = wb.addWorksheet("Detail", { views: [{ state: "frozen", xSplit: 2, ySplit: 1 }] });
  const header = [
    "No", "Nama Siswa", "Kelas", "Modul", "Remidi", "Nilai", "Status",
    "Benar (otomatis)", "Soal Dinilai Otomatis", "Esai Menunggu", "Total Soal", "Waktu Selesai",
  ];
  ws.addRow(header);
  styleHeader(ws, header.length);
  [6, 30, 8, 38, 9, 9, 18, 14, 14, 13, 11, 20].forEach((w, i) => { ws.getColumn(i + 1).width = w; });

  allDetail.forEach((d, i) => {
    const row = ws.addRow([
      i + 1, d.nama, Number(d.kelas), d.modul, d.remidi ? "Ya" : "-", d.nilai, d.status,
      d.benar, d.dinilaiOtomatis, d.esaiMenunggu, d.totalSoal, d.selesai ? toExcelDate(d.selesai) : null,
    ]);
    styleBodyRow(row, header.length, 3);
    row.getCell(2).alignment = { vertical: "middle", horizontal: "left" };
    row.getCell(4).alignment = { vertical: "middle", horizontal: "left" };
    row.getCell(12).numFmt = DATE_FMT;
    if (d.status !== "Selesai") row.getCell(7).fill = PENDING_FILL;
  });

  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: header.length } };
  return ws;
}

// ---------- Sheet info ----------
function addInfoSheet(wb, info) {
  const ws = wb.addWorksheet("Info");
  ws.getColumn(1).width = 22;
  ws.getColumn(2).width = 90;

  const title = ws.addRow(["Rekap Nilai LUDUS", ""]);
  title.getCell(1).font = { bold: true, size: 16, color: { argb: "FF6C5CE7" } };
  ws.addRow([]);

  const kv = [
    ["Diekspor oleh", info.guruNama || "-"],
    ["Waktu ekspor", formatDateTime(info.now)],
    ["Cakupan", info.scopeLabel],
    ["Periode", info.periodLabel],
    ["Jumlah siswa", info.studentCount],
    ["Jumlah data modul", info.entryCount],
  ];
  kv.forEach(([k, v]) => {
    const r = ws.addRow([k, v]);
    r.getCell(1).font = { bold: true };
    r.getCell(2).alignment = { horizontal: "left", wrapText: true };
  });

  ws.addRow([]);
  const noteHead = ws.addRow(["Catatan perhitungan", ""]);
  noteHead.getCell(1).font = { bold: true };
  [
    "Modul dengan judul yang sama (termasuk remidi / [Pengulangan]) digabung dalam satu kolom; nilainya rata-rata dari modul-modul itu.",
    "Nilai Akhir = rata-rata nilai tiap kolom modul yang sudah selesai dinilai (cara hitung sama dengan Dashboard Guru).",
    "\"Menunggu\" (sel kuning) = masih ada esai yang belum dinilai guru; kolom itu belum ikut dihitung di Nilai Akhir.",
    "Sel kosong = siswa belum mengerjakan modul tersebut (pada periode yang dipilih).",
    "Filter periode memakai waktu modul diselesaikan / dinilai selesai oleh guru. Esai yang baru dinilai di luar periode tidak ikut.",
    "Sheet \"Detail\" berisi satu baris per modul sehingga bisa disaring atau dibuat pivot sendiri (per bulan, per semester, dsb.).",
  ].forEach((n) => {
    const r = ws.addRow(["", n]);
    r.getCell(2).alignment = { wrapText: true, vertical: "top" };
  });
}

// ---------- Nama file ----------
function slug(str) {
  return String(str || "")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40);
}

function todayStamp(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// ---------- Membangun workbook ----------
// selected: siswa terpilih (hasil selectStudents). Tidak menyentuh DOM, bisa dites di Node.
export function buildWorkbook(ExcelJS, { selected, modules, scope, kelas, period, guruNama, now }) {
  if (!selected || selected.length === 0) throw new Error("Tidak ada siswa untuk diekspor.");
  const per = period || { from: null, to: null };
  const ts = now || Date.now();

  const kelasList = [...new Set(selected.map((s) => String(s.kelas)))].sort((a, b) => Number(a) - Number(b));
  const wb = new ExcelJS.Workbook();
  wb.creator = "LUDUS";
  wb.created = new Date(ts);

  const allDetail = [];
  kelasList.forEach((k) => {
    const students = selected.filter((s) => String(s.kelas) === k);
    const data = collectClass(k, students, modules || [], per);
    addClassSheet(wb, data, { single: scope === "siswa" });
    allDetail.push(...data.detail);
  });
  addDetailSheet(wb, allDetail);

  let scopeLabel;
  let fileSlug;
  if (scope === "siswa") {
    scopeLabel = `Satu siswa: ${nameOf(selected[0])} (Kelas ${selected[0].kelas})`;
    fileSlug = slug(nameOf(selected[0])) || "Siswa";
  } else if (scope === "kelas") {
    scopeLabel = `Satu kelas: Kelas ${kelas}`;
    fileSlug = `Kelas-${kelas}`;
  } else {
    scopeLabel = "Semua siswa";
    fileSlug = "Semua-Siswa";
  }

  addInfoSheet(wb, {
    guruNama,
    now: ts,
    scopeLabel,
    periodLabel: describePeriod(per),
    studentCount: selected.length,
    entryCount: allDetail.length,
  });

  return {
    wb,
    filename: `Rekap-Nilai_${fileSlug}_${todayStamp(ts)}.xlsx`,
    studentCount: selected.length,
    entryCount: allDetail.length,
  };
}

// ---------- Titik masuk dari Dashboard Guru ----------
export async function exportNilaiExcel({ students, modules, scope, kelas, studentId, dari, sampai, guruNama }) {
  const period = parsePeriod(dari, sampai);
  const selected = selectStudents(students, { scope, kelas, studentId });
  if (selected.length === 0) {
    throw new Error(
      scope === "siswa" ? "Pilih siswa terlebih dahulu." : "Belum ada siswa pada cakupan yang dipilih."
    );
  }

  const ExcelJS = await loadExcelJS();
  const { wb, filename, studentCount, entryCount } = buildWorkbook(ExcelJS, {
    selected, modules, scope, kelas, period, guruNama, now: Date.now(),
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);

  return { filename, studentCount, entryCount };
}
