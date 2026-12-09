// Kebijakan cache login offline guru (mode multi). Modul murni: tidak menyentuh
// DOM, localStorage, atau Firebase, supaya bisa diuji dengan node:test.
//
// SPEC bagian 8: login offline berlaku maksimal 7 hari sejak login ONLINE
// terakhir. Karena itu penanda waktu (savedAt) dan isi cache hanya boleh
// diperbarui oleh login ONLINE yang berhasil. Login offline TIDAK boleh
// memperbaruinya, kalau tidak batas 7 hari bergeser terus (T-23, Risiko #21).

export const LOGIN_SOURCE_ONLINE = "online";
export const LOGIN_SOURCE_OFFLINE = "offline";

// Hanya sumber "online" yang persis boleh memperbarui cache. Nilai lain
// (offline, kosong, salah ketik) dianggap tidak boleh: lebih aman cache tidak
// diperbarui daripada batas 7 hari diperpanjang tanpa sengaja.
export function shouldRefreshTeacherCache(source) {
  return source === LOGIN_SOURCE_ONLINE;
}
