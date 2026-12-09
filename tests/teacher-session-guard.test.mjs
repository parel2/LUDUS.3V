import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateTeacherSession,
  TEACHER_REASONS,
  TEACHER_SESSION_MAX_AGE_MS,
} from "../teacher-session-guard.js";

const NOW = 1_700_000_000_000;
const SKEW = 60000;

// Session guru yang baru dibuat (createdAt = NOW) kecuali dinyatakan lain.
const guru = (serverId, createdAt = NOW) => ({
  role: "guru",
  createdAt,
  ...(serverId === undefined ? {} : { serverId }),
});

test("konstanta batas umur: 12 jam (usulan, belum diputuskan pemilik)", () => {
  assert.equal(TEACHER_SESSION_MAX_AGE_MS, 12 * 60 * 60 * 1000);
  assert.equal(TEACHER_REASONS.SESSION_EXPIRED, "session-expired");
});

test("mode lama: selalu ok", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: false, user: guru(), activeServerId: null, storedServerId: null, now: NOW }), { ok: true });
});
test("mode lama: selalu ok walau session sudah sangat lama atau tanpa createdAt", () => {
  const lama = guru("01", NOW - 100 * TEACHER_SESSION_MAX_AGE_MS);
  assert.deepEqual(evaluateTeacherSession({ multi: false, user: lama, activeServerId: "01", storedServerId: "01", now: NOW }), { ok: true });
  assert.deepEqual(evaluateTeacherSession({ multi: false, user: { role: "guru" }, activeServerId: null, storedServerId: null, now: NOW }), { ok: true });
  assert.deepEqual(evaluateTeacherSession({ multi: false, user: lama, activeServerId: "01", storedServerId: "01" }), { ok: true });
});
test("mode multi: server cocok dan session baru lolos", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("02"), activeServerId: "02", storedServerId: "02", now: NOW }), { ok: true });
});
test("mode multi: server tersimpan hilang", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("02"), activeServerId: "01", storedServerId: null, now: NOW }), { ok: false, reason: TEACHER_REASONS.NO_STORED_SERVER });
});
test("mode multi: session tanpa serverId ditolak", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru(), activeServerId: "01", storedServerId: "01", now: NOW }), { ok: false, reason: TEACHER_REASONS.NO_SESSION_SERVER });
});
test("mode multi: server session beda dengan server aktif", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("01"), activeServerId: "02", storedServerId: "02", now: NOW }), { ok: false, reason: TEACHER_REASONS.SERVER_MISMATCH });
});
test("mode multi: bukan guru atau tanpa session tidak dijaga di sini", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: null, activeServerId: null, storedServerId: null, now: NOW }), { ok: true });
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: { role: "siswa" }, activeServerId: null, storedServerId: null, now: NOW }), { ok: true });
});

// --- Batas umur session (T-24) ---
const cek = (createdAt, now = NOW) =>
  evaluateTeacherSession({ multi: true, user: guru("01", createdAt), activeServerId: "01", storedServerId: "01", now });
const KEDALUWARSA = { ok: false, reason: TEACHER_REASONS.SESSION_EXPIRED };

test("mode multi: session berumur 1 jam lolos", () => {
  assert.deepEqual(cek(NOW - 60 * 60 * 1000), { ok: true });
});
test("mode multi: tepat di batas umur lolos", () => {
  assert.deepEqual(cek(NOW - TEACHER_SESSION_MAX_AGE_MS), { ok: true });
});
test("mode multi: satu milidetik lewat batas ditolak", () => {
  assert.deepEqual(cek(NOW - TEACHER_SESSION_MAX_AGE_MS - 1), KEDALUWARSA);
});
test("mode multi: 13 jam ditolak", () => {
  assert.deepEqual(cek(NOW - 13 * 60 * 60 * 1000), KEDALUWARSA);
});
test("mode multi: createdAt hilang ditolak", () => {
  const user = { role: "guru", serverId: "01" };
  assert.deepEqual(evaluateTeacherSession({ multi: true, user, activeServerId: "01", storedServerId: "01", now: NOW }), KEDALUWARSA);
});
test("mode multi: createdAt bukan angka ditolak", () => {
  for (const bad of [null, "", "abc", String(NOW), {}, [], true, NaN, Infinity, -Infinity]) {
    assert.deepEqual(cek(bad), KEDALUWARSA, "createdAt=" + String(bad));
  }
});
test("mode multi: now bukan angka sah ditolak (gagal tertutup)", () => {
  // Dipanggil langsung (bukan lewat cek) supaya nilai bawaan parameter tidak
  // menggantikan undefined.
  for (const bad of [undefined, null, NaN, "1700000000000"]) {
    assert.deepEqual(
      evaluateTeacherSession({ multi: true, user: guru("01"), activeServerId: "01", storedServerId: "01", now: bad }),
      KEDALUWARSA,
      "now=" + String(bad)
    );
  }
});
test("mode multi: jam mundur sampai satu menit masih lolos", () => {
  assert.deepEqual(cek(NOW + SKEW), { ok: true });
});
test("mode multi: jam mundur lebih dari satu menit ditolak", () => {
  assert.deepEqual(cek(NOW + SKEW + 1), KEDALUWARSA);
});
test("urutan alasan lama tidak berubah: server dinilai sebelum umur session", () => {
  const tua = NOW - 100 * TEACHER_SESSION_MAX_AGE_MS;
  // server tersimpan hilang menang atas session kedaluwarsa
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("01", tua), activeServerId: "01", storedServerId: null, now: NOW }), { ok: false, reason: TEACHER_REASONS.NO_STORED_SERVER });
  // tanpa serverId menang atas session kedaluwarsa
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru(undefined, tua), activeServerId: "01", storedServerId: "01", now: NOW }), { ok: false, reason: TEACHER_REASONS.NO_SESSION_SERVER });
  // server tidak cocok menang atas session kedaluwarsa
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("01", tua), activeServerId: "02", storedServerId: "02", now: NOW }), { ok: false, reason: TEACHER_REASONS.SERVER_MISMATCH });
});
test("bukan guru tidak terkena batas umur", () => {
  const siswa = { role: "siswa", createdAt: NOW - 100 * TEACHER_SESSION_MAX_AGE_MS };
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: siswa, activeServerId: "01", storedServerId: "01", now: NOW }), { ok: true });
});
