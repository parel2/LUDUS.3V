// LUDUS — Logika murni panel admin (Tahap 3B).
//
// Tanpa Firebase dan tanpa DOM: validasi input server/guru, pembuatan rekaman
// hash, penyamaran kolom kredensial. Dipisah dari admin-panel.js supaya bisa
// diuji di Node (npm test). TIDAK menyimpan atau mencetak rahasia apa pun.
import { canonSecret, createHashRecord, PBKDF2_ITERATIONS } from "./crypto-hash.js";
import { normalizeName } from "./auth-helpers.js";
import { isServerCode } from "./student-suffix.js";

export const MIN_SECRET_LENGTH = 12;
export const SERVER1_CODE = "01";

// Field config Firebase yang dikenal (sama dengan CONFIG_KEYS di firebase-config.js).
export const CONFIG_KEYS = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId",
];
const REQUIRED_CONFIG_KEYS = ["apiKey", "projectId", "appId"];

// Salinan aturan master-connection.js::isValidDocId (modul itu memuat CDN
// sehingga tidak bisa diimpor di Node). Ubah keduanya bersamaan.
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

/** Password/kode sah bila minimal 12 karakter setelah trim + NFC. */
export function secretLengthOk(secret) {
  return canonSecret(secret == null ? "" : secret).length >= MIN_SECRET_LENGTH;
}

// ---- Server ----------------------------------------------------------------

/** Tempel config sebagai JSON -> { config } atau { error }. */
export function parseConfigJson(text) {
  const t = String(text == null ? "" : text).trim();
  if (!t) return { error: "Tempel config Firebase server (format JSON)." };
  let obj;
  try {
    obj = JSON.parse(t);
  } catch (e) {
    return {
      error:
        "Config bukan JSON yang valid. Nama field harus memakai tanda kutip ganda, mis. {\"apiKey\": \"...\", \"projectId\": \"...\"}, tanpa 'const' dan tanpa titik koma.",
    };
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return { error: "Config harus berupa objek JSON { ... }." };
  }
  return { config: obj };
}

/**
 * Memeriksa config server.
 * ctx = { masterProjectId, masterAppId, server1ProjectId, others: [{code, projectId}], code }
 * Mengembalikan { clean, errors, warnings, ignored }. Hanya field yang dikenal
 * diteruskan ke `clean`.
 */
export function checkServerConfig(raw, ctx) {
  const errors = [];
  const warnings = [];
  const clean = {};
  const ignored = [];

  Object.keys(raw || {}).forEach((k) => {
    if (CONFIG_KEYS.includes(k)) {
      const v = raw[k];
      if (typeof v === "string" && v.trim() !== "") clean[k] = v.trim();
    } else {
      ignored.push(k);
    }
  });

  const missing = REQUIRED_CONFIG_KEYS.filter((k) => !clean[k]);
  if (missing.length) {
    errors.push("Config tidak lengkap. Wajib ada: " + missing.join(", ") + " (berupa teks).");
  }

  const pid = String(clean.projectId || "").toLowerCase();
  if (pid && pid === String(ctx.masterProjectId).toLowerCase()) {
    errors.push("Ditolak: config ini menunjuk ke project master. Master tidak boleh dipakai sebagai server data.");
  }
  if (clean.appId && ctx.masterAppId && clean.appId === ctx.masterAppId) {
    errors.push("Ditolak: appId ini milik master.");
  }
  if (
    ctx.code === SERVER1_CODE &&
    pid &&
    pid !== String(ctx.server1ProjectId).toLowerCase()
  ) {
    errors.push("Server 01 adalah database lama dan projectId-nya tidak boleh diganti.");
  }

  if (pid) {
    const same = (ctx.others || []).filter(
      (s) => s.code !== ctx.code && String(s.projectId || "").toLowerCase() === pid
    );
    if (same.length) {
      warnings.push(
        "projectId yang sama sudah dipakai server " +
          same.map((s) => s.code).join(", ") +
          ". Dua server pada project yang sama berbagi data yang sama."
      );
    }
  }
  if (ignored.length) {
    warnings.push("Field tidak dikenal diabaikan: " + ignored.join(", ") + ".");
  }
  return { clean, errors, warnings, ignored };
}

/** Pesan galat untuk kode+nama server baru atau yang diubah (daftar, bisa kosong). */
export function validateServerMeta({ code, nama }) {
  const errors = [];
  if (!isServerCode(code)) {
    errors.push("Kode server harus tepat 2 digit, 01 sampai 99 (mis. 02).");
  }
  const n = String(nama == null ? "" : nama).trim();
  if (!n) errors.push("Isi nama server.");
  if (n.length > 60) errors.push("Nama server maksimal 60 karakter.");
  return errors;
}

/** Kode bebas berikutnya ("02", "03", ...), atau "" bila penuh. */
export function suggestNextCode(usedCodes) {
  const used = new Set((usedCodes || []).map(String));
  for (let i = 1; i <= 99; i++) {
    const c = String(i).padStart(2, "0");
    if (!used.has(c)) return c;
  }
  return "";
}

// ---- Guru ------------------------------------------------------------------

/**
 * Memeriksa input guru baru. servers = [{code, aktif, hasConfig}].
 * Mengembalikan { errors, docId, namaDisplay }.
 */
export function validateTeacherInput(input, servers) {
  const errors = [];
  const loginName = String(input.loginName == null ? "" : input.loginName);
  const docId = normalizeName(loginName);
  if (!docId) {
    errors.push("Isi nama login guru.");
  } else if (!isValidDocId(docId)) {
    errors.push(
      "Nama login tidak sah: tidak boleh berisi '/', bukan '.' atau '..', dan tidak boleh berbentuk __x__."
    );
  }
  if (!secretLengthOk(input.password)) {
    errors.push("Password minimal " + MIN_SECRET_LENGTH + " karakter.");
  }
  if (!secretLengthOk(input.kode)) {
    errors.push("Kode guru minimal " + MIN_SECRET_LENGTH + " karakter.");
  }
  if (!isServerCode(input.serverId)) {
    errors.push("Pilih server untuk guru ini.");
  } else {
    const s = (servers || []).find((x) => x.code === String(input.serverId));
    if (!s) errors.push("Server " + input.serverId + " tidak terdaftar.");
    else if (s.aktif !== true || !s.hasConfig) {
      errors.push("Server " + input.serverId + " tidak aktif atau belum punya config.");
    }
  }
  const namaDisplay = String(input.displayName == null ? "" : input.displayName).trim() || loginName.trim();
  return { errors, docId, namaDisplay };
}

/** Dokumen teachers/{docId} lengkap dengan hash PBKDF2 baru (tanpa rahasia asli). */
export async function buildTeacherDoc({ namaDisplay, password, kode, serverId }) {
  const pw = await createHashRecord(password, PBKDF2_ITERATIONS);
  const kd = await createHashRecord(kode, PBKDF2_ITERATIONS);
  return {
    namaDisplay,
    passwordHash: pw.hash,
    salt: pw.salt,
    iterasi: PBKDF2_ITERATIONS,
    kodeHash: kd.hash,
    kodeSalt: kd.salt,
    serverId: String(serverId),
    aktif: true,
  };
}

/**
 * Field yang diubah saat reset password dan/atau ganti kode. Satu pasang boleh
 * diganti sendiri hanya bila iterasi dokumen sama dengan iterasi bawaan; bila
 * beda (atau dokumen berhash lama), KEDUA pasang harus diganti sekaligus.
 * Melempar Error berpesan Indonesia bila input tidak sah.
 */
export async function buildCredentialUpdate(existing, { password, kode }) {
  const hasPw = password != null && String(password) !== "";
  const hasKode = kode != null && String(kode) !== "";
  if (!hasPw && !hasKode) throw new Error("Isi password baru atau kode baru.");
  if (hasPw && !secretLengthOk(password)) {
    throw new Error("Password minimal " + MIN_SECRET_LENGTH + " karakter.");
  }
  if (hasKode && !secretLengthOk(kode)) {
    throw new Error("Kode guru minimal " + MIN_SECRET_LENGTH + " karakter.");
  }
  const sameIter = Number(existing && existing.iterasi) === PBKDF2_ITERATIONS;
  if (!sameIter && !(hasPw && hasKode)) {
    throw new Error(
      "Iterasi hash guru ini berbeda dari bawaan. Isi password baru DAN kode baru sekaligus agar kedua pasang hash diganti."
    );
  }
  const out = {};
  if (hasPw) {
    const r = await createHashRecord(password, PBKDF2_ITERATIONS);
    out.passwordHash = r.hash;
    out.salt = r.salt;
  }
  if (hasKode) {
    const r = await createHashRecord(kode, PBKDF2_ITERATIONS);
    out.kodeHash = r.hash;
    out.kodeSalt = r.salt;
  }
  if (hasPw && hasKode) out.iterasi = PBKDF2_ITERATIONS;
  return out;
}

// ---- Lihat Data: penyamaran kolom kredensial ---------------------------------

const SENSITIVE_KEY = /(hash|salt|password|passwd|kode|secret|token|apikey|api_key)/i;
export const REDACTED = "[disembunyikan]";

export function isSensitiveKey(key) {
  return SENSITIVE_KEY.test(String(key));
}

/** Salinan dalam dengan nilai kolom kredensial diganti penanda (rekursif). */
export function redactValue(value, depth = 0) {
  if (depth > 8) return "[terlalu dalam]";
  if (Array.isArray(value)) return value.map((v) => redactValue(v, depth + 1));
  if (value && typeof value === "object") {
    const out = {};
    Object.keys(value).forEach((k) => {
      out[k] = isSensitiveKey(k) ? REDACTED : redactValue(value[k], depth + 1);
    });
    return out;
  }
  return value;
}

/** Ringkasan satu baris per field untuk daftar baca-saja. */
export function summarizeDoc(data) {
  const rows = [];
  Object.keys(data || {}).forEach((k) => {
    const v = data[k];
    let text;
    if (isSensitiveKey(k)) text = REDACTED;
    else if (Array.isArray(v)) text = "[" + v.length + " item]";
    else if (v && typeof v === "object") text = "{" + Object.keys(v).length + " field}";
    else {
      text = String(v);
      if (text.length > 100) text = text.slice(0, 100) + "...";
    }
    rows.push({ key: k, text });
  });
  return rows;
}
