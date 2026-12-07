import test from "node:test";
import assert from "node:assert/strict";
import {
  prepareStudentRegistration,
  hasIdenticalStudent,
  buildStudentProfile,
  guardTeacherServer,
} from "../student-register.js";
import { hashPassword } from "../auth-helpers.js";
import { splitServerCode } from "../student-suffix.js";

test("prepareStudentRegistration: password lengkap = dasar + kode, hash lama dari password lengkap", () => {
  const r = prepareStudentRegistration("kucing", "02");
  assert.equal(r.error, undefined);
  assert.equal(r.fullPassword, "kucing02");
  assert.equal(r.passwordHash, hashPassword("kucing02"));
  assert.notEqual(r.passwordHash, hashPassword("kucing"));
});

test("prepareStudentRegistration: spasi di ujung dibuang; kode terbaca kembali oleh login", () => {
  const r = prepareStudentRegistration("  kucing  ", "07");
  assert.equal(r.fullPassword, "kucing07");
  assert.deepEqual(splitServerCode(r.fullPassword), { base: "kucing", code: "07" });
});

test("prepareStudentRegistration: password dasar berakhiran angka tetap ditambah kode", () => {
  const r = prepareStudentRegistration("kucing02", "01");
  assert.equal(r.fullPassword, "kucing0201");
  assert.equal(splitServerCode(r.fullPassword).code, "01");
});

test("prepareStudentRegistration: password dasar kosong atau pendek ditolak", () => {
  assert.match(prepareStudentRegistration("", "01").error, /password dasar/i);
  assert.match(prepareStudentRegistration("   ", "01").error, /password dasar/i);
  assert.match(prepareStudentRegistration("abc", "01").error, /minimal 4/);
  assert.match(prepareStudentRegistration(undefined, "01").error, /password dasar/i);
});

test("prepareStudentRegistration: kode server tidak sah ditolak (tidak melempar)", () => {
  for (const bad of [undefined, null, "", "1", "001", "00", "ab"]) {
    assert.match(prepareStudentRegistration("kucing", bad).error, /Kode server/);
  }
});

test("hasIdenticalStudent: hanya hash identik yang dianggap duplikat", () => {
  const h = hashPassword("kucing01");
  assert.equal(hasIdenticalStudent([{ passwordHash: h }], h), true);
  assert.equal(hasIdenticalStudent([{ passwordHash: hashPassword("anjing01") }], h), false);
  assert.equal(hasIdenticalStudent([], h), false);
  assert.equal(hasIdenticalStudent(undefined, h), false);
  assert.equal(hasIdenticalStudent([null, { passwordHash: h }], h), true);
});

test("buildStudentProfile: bentuk sama dengan guru.js lama (tanpa id)", () => {
  const p = buildStudentProfile({
    uid: "u_x", normNama: "budi", namaDisplay: "Budi", passwordHash: "habc",
    kelas: "4", createdBy: "u_guru", now: 123,
  });
  assert.deepEqual(Object.keys(p), [
    "uid", "nama", "namaDisplay", "passwordHash", "kelas", "role", "createdAt", "createdBy",
  ]);
  assert.equal(p.role, "siswa");
  assert.equal(p.createdBy, "u_guru");
  assert.equal("id" in p, false);
});

test("guardTeacherServer", () => {
  assert.equal(guardTeacherServer({ serverId: "02" }, "02"), null);
  assert.match(guardTeacherServer({ serverId: "02" }, "01"), /tidak cocok/);
  assert.match(guardTeacherServer({ serverId: "02" }, null), /tidak cocok/);
  assert.match(guardTeacherServer({}, "01"), /kode server/);
  assert.match(guardTeacherServer(null, "01"), /kode server/);
});
