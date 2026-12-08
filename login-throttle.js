// ============================================================================
// PEMBATAS PERCOBAAN BERUNTUN LOGIN ADMIN (T-07, Risiko #20 sisa).
//
// Masalah: nama yang tidak terdaftar sebagai guru (salah ketik atau tebakan)
// memicu sign-in ke Firebase Auth admin. Terlalu banyak percobaan membuat Auth
// menjawab `auth/too-many-requests`, dan login admin yang sah ikut terkunci
// sementara. Modul ini memberi jeda bertahap di SISI KLIEN sebelum sign-in
// admin dicoba lagi. Ini bukan pengaman (penyerang bisa membuka tab baru);
// tujuannya hanya mengurangi salah ketik beruntun yang tidak sengaja.
//
// Modul MURNI: tidak mengimpor apa pun, tidak menyentuh DOM atau Firebase.
// Penyimpanan dan waktu selalu diberikan dari luar supaya bisa diuji.
//
// Yang dihitung: hanya kegagalan "kredensial salah" pada sign-in admin.
// Gangguan jaringan dan galat lain TIDAK dihitung.
// Keadaan rusak atau penyimpanan gagal = jeda 0 (admin tidak pernah terkunci
// karena galat penyimpanan).
// ============================================================================

export const THROTTLE_KEY = "ludus.adminThrottle";

// Jeda (detik) sebelum percobaan ke-1, ke-2, ke-3, ... Percobaan setelah daftar
// habis memakai nilai terakhir.
export const DELAYS_SECONDS = [0, 0, 5, 15, 30];

export const MAX_DELAY_SECONDS = DELAYS_SECONDS[DELAYS_SECONDS.length - 1];

export function emptyState() {
  return { fails: 0, until: 0 };
}

/** Jeda (detik) yang berlaku setelah `fails` kegagalan beruntun. */
export function delayForFailures(fails) {
  const n = Number(fails);
  if (!Number.isInteger(n) || n < 0) return 0;
  return DELAYS_SECONDS[Math.min(n, DELAYS_SECONDS.length - 1)];
}

/** Ubah data mentah (dari penyimpanan) menjadi keadaan yang sah, atau kosong. */
export function normalizeState(raw) {
  if (!raw || typeof raw !== "object") return emptyState();
  const fails = Number(raw.fails);
  const until = Number(raw.until);
  if (!Number.isInteger(fails) || fails < 0) return emptyState();
  if (!Number.isFinite(until) || until < 0) return emptyState();
  return { fails, until };
}

/**
 * Sisa detik menunggu (bilangan bulat >= 0). Dibatasi MAX_DELAY_SECONDS supaya
 * nilai `until` yang rusak atau jam perangkat yang bergeser tidak mengunci
 * admin lebih lama dari jeda terpanjang.
 */
export function secondsToWait(state, now) {
  const s = normalizeState(state);
  const t = Number(now);
  if (!Number.isFinite(t)) return 0;
  const remainingMs = s.until - t;
  if (remainingMs <= 0) return 0;
  return Math.min(Math.ceil(remainingMs / 1000), MAX_DELAY_SECONDS);
}

/** Keadaan baru setelah satu kegagalan kredensial pada waktu `now` (ms). */
export function registerFailure(state, now) {
  const s = normalizeState(state);
  const fails = s.fails + 1;
  const wait = delayForFailures(fails);
  return { fails, until: wait > 0 ? Number(now) + wait * 1000 : 0 };
}

/** Keadaan setelah login berhasil: penghitung kembali ke nol. */
export function registerSuccess() {
  return emptyState();
}

/** Baca keadaan dari penyimpanan bergaya sessionStorage. Gagal = kosong. */
export function loadState(storage) {
  try {
    const raw = storage.getItem(THROTTLE_KEY);
    return raw ? normalizeState(JSON.parse(raw)) : emptyState();
  } catch (e) {
    return emptyState();
  }
}

/** Simpan keadaan. Mengembalikan true bila berhasil; galat ditelan. */
export function saveState(storage, state) {
  try {
    storage.setItem(THROTTLE_KEY, JSON.stringify(normalizeState(state)));
    return true;
  } catch (e) {
    return false;
  }
}

/** Hapus keadaan (dipakai setelah login berhasil). Galat ditelan. */
export function clearState(storage) {
  try {
    storage.removeItem(THROTTLE_KEY);
    return true;
  } catch (e) {
    return false;
  }
}
