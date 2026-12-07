import test from "node:test";
import assert from "node:assert/strict";
import { evaluateTeacherSession, TEACHER_REASONS } from "../teacher-session-guard.js";

const guru = (serverId) => ({ role: "guru", ...(serverId === undefined ? {} : { serverId }) });

test("mode lama: selalu ok", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: false, user: guru(), activeServerId: null, storedServerId: null }), { ok: true });
});
test("mode multi: server cocok", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("02"), activeServerId: "02", storedServerId: "02" }), { ok: true });
});
test("mode multi: server tersimpan hilang", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("02"), activeServerId: "01", storedServerId: null }), { ok: false, reason: TEACHER_REASONS.NO_STORED_SERVER });
});
test("mode multi: session tanpa serverId ditolak", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru(), activeServerId: "01", storedServerId: "01" }), { ok: false, reason: TEACHER_REASONS.NO_SESSION_SERVER });
});
test("mode multi: server session beda dengan server aktif", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: guru("01"), activeServerId: "02", storedServerId: "02" }), { ok: false, reason: TEACHER_REASONS.SERVER_MISMATCH });
});
test("mode multi: bukan guru atau tanpa session tidak dijaga di sini", () => {
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: null, activeServerId: null, storedServerId: null }), { ok: true });
  assert.deepEqual(evaluateTeacherSession({ multi: true, user: { role: "siswa" }, activeServerId: null, storedServerId: null }), { ok: true });
});
