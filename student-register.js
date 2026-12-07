// LUDUS — Logika bersama pendaftaran siswa (Tahap 4, SPEC bagian 5). Modul
// MURNI (tanpa Firebase/DOM). Dipakai guru.js::submitNewStudent (hanya mode
// multi) dan admin-siswa.js supaya aturannya tidak diduplikasi.
//
// Keputusan hash (Tahap 4): siswa BARU tetap memakai hash LAMA (hashPassword)
// supaya rollback ke mode lama tidak memutus siswa; migrasi ke PBKDF2 dibahas di
// Tahap 5 bersama Firebase Authentication. Login mengenali kedua format.
import { hashPassword } from "./auth-helpers.js";
import {
  appendServerCode,
  validateBasePassword,
  isServerCode,
} from "./student-suffix.js";

/**
 * Password dasar + kode server -> { fullPassword, passwordHash } atau { error }.
 * Password lengkap = dasar (di-trim) + kode; hash = hashPassword(lengkap).
 */
export function prepareStudentRegistration(basePassword, serverCode) {
  const err = validateBasePassword(basePassword);
  if (err) return { error: err };
  if (!isServerCode(serverCode)) {
    return { error: "Kode server tidak valid. Keluar lalu masuk lagi." };
  }
  const fullPassword = appendServerCode(basePassword, serverCode);
  return { fullPassword, passwordHash: hashPassword(fullPassword) };
}

/**
 * Aturan duplikat SPEC bagian 5: tolak bila nama + kelas + password identik.
 * `docs` = data dokumen siswa dengan nama + kelas yang sama (hasil query);
 * di sini hanya passwordHash yang dibandingkan.
 */
export function hasIdenticalStudent(docs, passwordHash) {
  return (docs || []).some((d) => d && d.passwordHash === passwordHash);
}

/**
 * Bentuk dokumen siswa = persis guru.js::submitNewStudent yang lama: tanpa
 * field id (id dokumen = uid), createdBy = uid guru (admin: "admin").
 */
export function buildStudentProfile({
  uid,
  normNama,
  namaDisplay,
  passwordHash,
  kelas,
  createdBy,
  now,
}) {
  return {
    uid,
    nama: normNama,
    namaDisplay,
    passwordHash,
    kelas,
    role: "siswa",
    createdAt: now,
    createdBy,
  };
}

/**
 * Penjaga guru: pendaftaran hanya boleh ke server milik guru. Mengembalikan
 * pesan galat atau null. `activeServerId` = server data yang sedang tersambung.
 */
export function guardTeacherServer(user, activeServerId) {
  if (!user || !isServerCode(user.serverId)) {
    return "Sesi guru tidak memuat kode server. Keluar lalu masuk lagi.";
  }
  if (String(activeServerId) !== String(user.serverId)) {
    return (
      "Koneksi server tidak cocok dengan akun guru, jadi siswa tidak disimpan. " +
      "Keluar lalu masuk lagi."
    );
  }
  return null;
}
