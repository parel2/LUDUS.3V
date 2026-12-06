// LUDUS — Identitas akun Firebase Auth admin di project master.
//
// Firebase Auth (email+password) membutuhkan alamat email akun admin saat
// sign-in. Alamat ini adalah IDENTITAS akun (sama dengan yang tertulis di
// docs/SPEC.md bagian 3), BUKAN kredensial. Yang rahasia adalah password akun,
// yang tidak ada di kode mana pun: dirangkai saat runtime dari isian form
// (lihat signInAdmin di master-connection.js).
//
// Nama login admin, password, dan kode admin TIDAK boleh ditulis di sini atau
// di file lain mana pun.
//
// KEPUTUSAN PEMILIK: jika alamat ini juga dianggap tidak boleh ada di kode,
// file ini adalah satu-satunya tempat yang perlu diubah (mis. dibaca dari
// sumber lain), lihat docs/HANDOFF.md.
export const ADMIN_EMAIL = "parel3765@gmail.com";
