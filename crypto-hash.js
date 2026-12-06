// LUDUS — Hashing PBKDF2 (Web Crypto) untuk password dan kode guru.
//
// Satu modul bersama. Hash lama (auth-helpers.js::hashPassword, 32-bit tanpa
// salt, diawali "h") tetap dikenali supaya data lama tidak terputus.
//
// Format rekaman hash baru (disimpan di dokumen master teachers/{nama}):
//   hash       : hex 64 karakter (PBKDF2-HMAC-SHA256, 32 byte)
//   salt       : hex 32 karakter (16 byte acak)
//   iterations : bilangan bulat (disimpan per dokumen, supaya bisa dinaikkan
//                nanti tanpa merusak hash lama)
//
// PBKDF2_ITERATIONS = 100000. Alasan: login guru menghitung DUA hash (password
// dan kode). Di HP Android sederhana, 100.000 putaran SHA-256 kira-kira
// 0,2-0,8 detik per hash; 600.000 (anjuran umum untuk server) bisa lebih dari
// 3 detik per hash dan terasa macet. 100.000 masih jauh lebih mahal ditebak
// daripada hash lama 32-bit, dan jumlahnya disimpan per dokumen sehingga bisa
// dinaikkan kapan saja (tools/buat-hash.html memakai nilai yang sama).
// (Perkiraan waktu di HP berdasarkan pengalaman umum, belum diukur di perangkat
// sungguhan; ukur di HP termurah yang dipakai sekolah sebelum go-live.)
//
// Catatan: crypto.subtle hanya ada di konteks aman (HTTPS atau localhost).
// Membuka dev server lewat alamat IP LAN tanpa HTTPS di HP tidak akan bisa.
import { hashPassword } from "./auth-helpers.js";

export const PBKDF2_ITERATIONS = 100000;
export const MIN_ITERATIONS = 10000;
export const MAX_ITERATIONS = 1000000;

const enc = new TextEncoder();

function getSubtle() {
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle) {
    throw new Error(
      "Browser tidak mendukung Web Crypto di sini (perlu HTTPS atau localhost)."
    );
  }
  return subtle;
}

// Bentuk baku rahasia sebelum di-hash: trim + NFC (sama dengan hashPassword
// lama yang juga men-trim). tools/buat-hash.html HARUS memakai aturan yang sama.
export function canonSecret(secret) {
  return String(secret).trim().normalize("NFC");
}

export function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function hexToBytes(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) {
    throw new Error("Format hex tidak valid.");
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return out;
}

export function generateSalt() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

/** PBKDF2-HMAC-SHA256 -> hex 64 karakter. */
export async function pbkdf2Hex(secret, saltHex, iterations = PBKDF2_ITERATIONS) {
  const iter = Number(iterations);
  if (!Number.isInteger(iter) || iter < MIN_ITERATIONS || iter > MAX_ITERATIONS) {
    throw new Error("Jumlah iterasi tidak valid.");
  }
  const subtle = getSubtle();
  const key = await subtle.importKey(
    "raw",
    enc.encode(canonSecret(secret)),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(saltHex), iterations: iter },
    key,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

/** Membuat rekaman hash baru: { hash, salt, iterations }. */
export async function createHashRecord(secret, iterations = PBKDF2_ITERATIONS) {
  const salt = generateSalt();
  const hash = await pbkdf2Hex(secret, salt, iterations);
  return { hash, salt, iterations };
}

// Perbandingan waktu-tetap untuk dua string.
function safeEqual(a, b) {
  const x = String(a);
  const y = String(b);
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) {
    diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/**
 * Memeriksa rahasia terhadap rekaman { hash, salt?, iterations? }.
 * - Ada salt  -> PBKDF2.
 * - Tanpa salt dan hash berawalan "h" -> hash lama (auth-helpers.js).
 * Tidak pernah melempar karena data rusak: mengembalikan false.
 */
export async function verifySecret(secret, record) {
  try {
    if (!record || typeof record.hash !== "string" || record.hash === "") {
      return false;
    }
    if (record.salt) {
      const calc = await pbkdf2Hex(secret, record.salt, record.iterations);
      return safeEqual(calc, record.hash);
    }
    if (/^h[0-9a-z]+$/.test(record.hash)) {
      return safeEqual(hashPassword(secret), record.hash);
    }
    return false;
  } catch (e) {
    console.warn("verifySecret gagal:", e);
    return false;
  }
}
