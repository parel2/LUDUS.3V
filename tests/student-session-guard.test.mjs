import test from "node:test";
import assert from "node:assert/strict";
import { evaluateStudentSession, SESSION_REASONS } from "../student-session-guard.js";

const siswa = (serverId) => ({ role: "siswa", ...(serverId === undefined ? {} : { serverId }) });

test("mode lama: selalu ok, apa pun isinya", () => {
  assert.deepEqual(evaluateStudentSession({ multi: false, user: siswa("02"), activeServerId: "01", storedServerId: null }), { ok: true });
});

test("mode multi: server tersimpan ada dan cocok dengan session", () => {
  assert.deepEqual(evaluateStudentSession({ multi: true, user: siswa("02"), activeServerId: "02", storedServerId: "02" }), { ok: true });
});

test("mode multi: tanpa server tersimpan = login ulang (tidak jatuh diam-diam ke server 1)", () => {
  const r = evaluateStudentSession({ multi: true, user: siswa("02"), activeServerId: "01", storedServerId: null });
  assert.deepEqual(r, { ok: false, reason: SESSION_REASONS.NO_STORED_SERVER });
  const r2 = evaluateStudentSession({ multi: true, user: siswa(undefined), activeServerId: "01", storedServerId: null });
  assert.equal(r2.ok, false);
});

test("mode multi: serverId session beda dari server aktif = login ulang", () => {
  const r = evaluateStudentSession({ multi: true, user: siswa("02"), activeServerId: "03", storedServerId: "03" });
  assert.deepEqual(r, { ok: false, reason: SESSION_REASONS.SERVER_MISMATCH });
});

test("mode multi: session tanpa serverId (sebelum Tahap 4) tetap sah bila server tersimpan ada", () => {
  const r = evaluateStudentSession({ multi: true, user: siswa(undefined), activeServerId: "01", storedServerId: "01" });
  assert.deepEqual(r, { ok: true, legacySession: true });
});

test("bukan siswa atau tanpa session: tidak dihalangi di sini (pemeriksaan role lama yang mengarahkan)", () => {
  assert.equal(evaluateStudentSession({ multi: true, user: null, activeServerId: "01", storedServerId: null }).ok, true);
  assert.equal(evaluateStudentSession({ multi: true, user: { role: "guru" }, activeServerId: "01", storedServerId: null }).ok, true);
});

test("perbandingan serverId tidak peka tipe (angka vs teks)", () => {
  assert.equal(evaluateStudentSession({ multi: true, user: siswa("02"), activeServerId: "02", storedServerId: "02" }).ok, true);
});
