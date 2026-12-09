// LUDUS — Login siswa mode multi (Tahap 4, SPEC bagian 5). HANYA dipakai saat
// MODE_MULTI true (login.js memanggilnya); mode lama tidak melewati file ini.
//
// Urutan (rencana disusun oleh student-login-plan.js, maksimal DUA percobaan):
//   1. Server sesuai 2 karakter terakhir password. Kode "01" = config server 1
//      di dalam kode (tanpa bertanya ke master). Kode lain: master
//      servers/{kode} lewat getServer (hanya get), wajib aktif === true dan ada
//      config.
//   2. Cadangan: server 1 dari config di dalam kode, BUKAN dari master, supaya
//      siswa lama (tanpa akhiran) tetap bisa masuk walau master tidak terjangkau
//      atau servers/01 belum dibuat.
//
// Server yang tersimpan di perangkat (ludus.activeServer) TIDAK menentukan
// percobaan pertama (bisa sisa guru atau siswa lain). Satu-satunya pemakaian:
// master tidak terjangkau DAN serverId tersimpan = kode dari akhiran password,
// maka config tersimpan itu dipakai (login offline). Tidak ada percobaan ketiga.
//
// Sebelum tiap query, koneksi diganti dengan useServer() (config master tetap
// ditolak penjaga di firebase-config.js). Server aktif baru disimpan
// (saveActiveServer) HANYA setelah login berhasil.
import {
  db,
  collection,
  query,
  where,
  getDocs,
  useServer,
  saveActiveServer,
  getStoredServer,
} from "./firebase-config.js";
import { server1Config, SERVER1_ID } from "./server-1-config.js";
import { verifySecret } from "./crypto-hash.js";
import {
  buildStudentLoginPlan,
  classifyServerDoc,
  choosePrimarySource,
  classifyFirebaseError,
  classifyNoMatch,
  failureMessage,
  STUDENT_MESSAGES,
} from "./student-login-plan.js";

function isOnline() {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

async function loadMaster() {
  try {
    return await import("./master-connection.js");
  } catch (err) {
    // Gagal memuat modul master dari CDN = anggap master tidak terjangkau.
    console.warn("Modul master gagal dimuat:", err);
    return null;
  }
}

// Menentukan config untuk satu langkah. Mengembalikan { config, serverId }
// atau { outcome } bila langkah ini tidak bisa dijalankan.
async function resolveStep(step, ctx) {
  if (step.source === "builtin") {
    return { config: server1Config, serverId: SERVER1_ID };
  }

  if (ctx.master === undefined) ctx.master = await loadMaster();

  let masterState = "unreachable";
  let srv = null;
  if (ctx.master) {
    try {
      srv = await ctx.master.getServer(step.code);
      masterState = classifyServerDoc(srv);
    } catch (err) {
      const kind = classifyFirebaseError(err, isOnline());
      if (kind === "network") {
        masterState = "unreachable";
      } else if (kind === "denied") {
        masterState = "denied";
      } else {
        console.error("Gagal membaca server dari master:", err);
        return { outcome: "unexpected" };
      }
    }
  }

  const stored = getStoredServer();
  const choice = choosePrimarySource({ code: step.code, masterState, stored });
  if (choice === "master") return { config: srv.config, serverId: step.code };
  if (choice === "stored") return { config: stored.config, serverId: stored.serverId };

  if (masterState === "unreachable") return { outcome: "network" };
  if (masterState === "denied") return { outcome: "denied" };
  // Kode tak dikenal, server nonaktif, atau tanpa config.
  return { outcome: "skipped" };
}

async function runStep(step, ctx, input) {
  const r = await resolveStep(step, ctx);
  if (r.outcome) return { outcome: r.outcome };

  try {
    useServer(r.config, r.serverId); // melempar bila config tidak valid / master
  } catch (err) {
    console.error("Config server siswa ditolak:", err);
    return { outcome: "config" };
  }

  let snap;
  try {
    snap = await getDocs(
      query(
        collection(db, "users"),
        where("nama", "==", input.normNama),
        where("kelas", "==", input.kelas),
        where("role", "==", "siswa")
      )
    );
  } catch (err) {
    const kind = classifyFirebaseError(err, isOnline());
    if (kind === "unexpected") console.error("Query siswa gagal:", err);
    return { outcome: kind };
  }

  // Cocokkan SELURUH password dengan hash tersimpan. verifySecret mengenali
  // hash lama (awalan "h", tanpa salt) dan PBKDF2 (ada salt).
  let matched = null;
  for (const d of snap.docs) {
    const data = d.data();
    const ok = await verifySecret(input.password, {
      hash: data.passwordHash,
      salt: data.salt,
      iterations: data.iterasi,
    });
    if (ok && !matched) matched = { id: d.id, ...data };
  }

  if (!matched) {
    // Hasil kosong dari cache (fromCache) berarti server tidak terjangkau,
    // walau navigator.onLine true (T-18): jangan dianggap "password salah".
    return {
      outcome: classifyNoMatch({
        fromCache: !!(snap.metadata && snap.metadata.fromCache),
      }),
    };
  }

  if (!saveActiveServer(r.serverId, r.config)) {
    // Tanpa ini siswa.html jatuh ke server 1 secara diam-diam.
    return { message: STUDENT_MESSAGES.STORAGE };
  }
  return { session: { ...matched, serverId: String(r.serverId) } };
}

/**
 * @param {{ normNama: string, kelas: string, password: string }} input
 * @returns {Promise<{ok:true, session:object} | {ok:false, message:string}>}
 */
export async function loginSiswaMulti(input) {
  const plan = buildStudentLoginPlan(input.password);
  const ctx = { master: undefined };
  const outcomes = [];
  for (const step of plan) {
    const r = await runStep(step, ctx, input);
    if (r.session) return { ok: true, session: r.session };
    if (r.message) return { ok: false, message: r.message };
    outcomes.push(r.outcome);
  }
  return { ok: false, message: failureMessage(outcomes) };
}
