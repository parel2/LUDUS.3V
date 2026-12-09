import test from "node:test";
import assert from "node:assert/strict";
import {
  buildStudentLoginPlan,
  classifyServerDoc,
  choosePrimarySource,
  classifyFirebaseError,
  classifyNoMatch,
  failureMessage,
  STUDENT_MESSAGES,
} from "../student-login-plan.js";

test("kode valid selain 01: server kode dari master, lalu cadangan server 1", () => {
  assert.deepEqual(buildStudentLoginPlan("kucing02"), [
    { code: "02", source: "master", role: "primary" },
    { code: "01", source: "builtin", role: "fallback" },
  ]);
});

test("kode 01: satu percobaan, config di dalam kode, tanpa duplikat", () => {
  assert.deepEqual(buildStudentLoginPlan("kucing01"), [
    { code: "01", source: "builtin", role: "primary" },
  ]);
});

test("kode tak dikenal atau bukan 2 digit: hanya cadangan server 1", () => {
  const only = [{ code: "01", source: "builtin", role: "fallback" }];
  assert.deepEqual(buildStudentLoginPlan("kucing"), only);
  assert.deepEqual(buildStudentLoginPlan("kucing00"), only);
  assert.deepEqual(buildStudentLoginPlan("kucing1"), only);
  assert.deepEqual(buildStudentLoginPlan("kucingab"), only);
});

test("password pendek: tidak ada akhiran, hanya cadangan; tidak melempar", () => {
  const only = [{ code: "01", source: "builtin", role: "fallback" }];
  assert.deepEqual(buildStudentLoginPlan("ab"), only);
  assert.deepEqual(buildStudentLoginPlan("12"), only); // basis kosong
  assert.deepEqual(buildStudentLoginPlan(""), only);
  assert.deepEqual(buildStudentLoginPlan(undefined), only);
});

test("password lama yang kebetulan berakhiran kode server lain: tetap ada cadangan", () => {
  const plan = buildStudentLoginPlan("tahun2024".slice(0, 7) + "07"); // berakhiran 07
  assert.equal(plan.length, 2);
  assert.equal(plan[0].code, "07");
  assert.equal(plan[1].code, "01");
  assert.equal(plan[1].source, "builtin");
});

test("spasi di ujung diabaikan seperti hashPassword", () => {
  assert.equal(buildStudentLoginPlan("  kucing02  ")[0].code, "02");
});

test("rencana tidak pernah lebih dari dua percobaan", () => {
  for (const p of ["a", "abcd01", "abcd02", "abcd99", "abcd00", "zz"]) {
    assert.ok(buildStudentLoginPlan(p).length <= 2);
  }
});

test("classifyServerDoc", () => {
  assert.equal(classifyServerDoc({ aktif: true, config: { apiKey: "x" } }), "ok");
  assert.equal(classifyServerDoc({ aktif: false, config: { apiKey: "x" } }), "unusable");
  assert.equal(classifyServerDoc({ aktif: "true", config: { apiKey: "x" } }), "unusable");
  assert.equal(classifyServerDoc({ aktif: true }), "unusable");
  assert.equal(classifyServerDoc(null), "unusable");
});

test("choosePrimarySource", () => {
  const stored = { serverId: "02", config: { apiKey: "x" } };
  assert.equal(choosePrimarySource({ code: "02", masterState: "ok", stored: null }), "master");
  assert.equal(choosePrimarySource({ code: "02", masterState: "unreachable", stored }), "stored");
  assert.equal(choosePrimarySource({ code: "03", masterState: "unreachable", stored }), "skip");
  assert.equal(choosePrimarySource({ code: "02", masterState: "unreachable", stored: null }), "skip");
  assert.equal(choosePrimarySource({ code: "02", masterState: "unusable", stored }), "skip");
  assert.equal(choosePrimarySource({ code: "02", masterState: "denied", stored }), "skip");
});

test("classifyFirebaseError: TypeError bukan jaringan", () => {
  assert.equal(classifyFirebaseError(new TypeError("x"), true), "unexpected");
  assert.equal(classifyFirebaseError({ code: "unavailable" }, true), "network");
  assert.equal(classifyFirebaseError({ code: "deadline-exceeded" }, true), "network");
  assert.equal(classifyFirebaseError({ code: "permission-denied" }, true), "denied");
  assert.equal(classifyFirebaseError(new Error("x"), false), "network");
});

test("classifyNoMatch: hasil kosong dari cache saat tampak online = network (T-18)", () => {
  assert.equal(classifyNoMatch({ fromCache: true, online: true }), "network");
});

test("classifyNoMatch: hasil kosong dari server = nomatch (password memang tidak cocok)", () => {
  assert.equal(classifyNoMatch({ fromCache: false, online: true }), "nomatch");
  assert.equal(classifyNoMatch({ fromCache: false, online: false }), "nomatch");
});

test("classifyNoMatch: hasil kosong dari cache saat offline tetap network", () => {
  assert.equal(classifyNoMatch({ fromCache: true, online: false }), "network");
});

test("classifyNoMatch: masukan tidak lengkap tidak melempar dan tidak dianggap jaringan", () => {
  assert.equal(classifyNoMatch(), "nomatch");
  assert.equal(classifyNoMatch({}), "nomatch");
});

test("classifyNoMatch dan failureMessage: cache kosong tidak jadi pesan password salah", () => {
  const out = classifyNoMatch({ fromCache: true, online: true });
  assert.equal(failureMessage([out]), STUDENT_MESSAGES.NETWORK);
  assert.notEqual(failureMessage([out]), STUDENT_MESSAGES.NOMATCH);
});

test("failureMessage: galat menang atas nomatch; tanpa galat = pesan periksa password", () => {
  assert.equal(failureMessage(["skipped", "nomatch"]), STUDENT_MESSAGES.NOMATCH);
  assert.equal(failureMessage(["nomatch"]), STUDENT_MESSAGES.NOMATCH);
  assert.equal(failureMessage(["network", "nomatch"]), STUDENT_MESSAGES.NETWORK);
  assert.equal(failureMessage(["config", "nomatch"]), STUDENT_MESSAGES.CONFIG);
  assert.equal(failureMessage(["unexpected", "nomatch"]), STUDENT_MESSAGES.UNEXPECTED);
  assert.match(STUDENT_MESSAGES.NOMATCH, /2 angka terakhir/);
});
