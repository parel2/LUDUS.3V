import test from "node:test";
import assert from "node:assert/strict";
import {
  parseConfigJson,
  checkServerConfig,
  validateServerMeta,
  suggestNextCode,
  validateTeacherInput,
  buildTeacherDoc,
  buildCredentialUpdate,
  secretLengthOk,
  isValidDocId,
  redactValue,
  summarizeDoc,
  isSensitiveKey,
  REDACTED,
} from "../admin-logic.js";
import { verifySecret, createHashRecord, PBKDF2_ITERATIONS } from "../crypto-hash.js";

const ctx = {
  masterProjectId: "ludus-3cc32",
  masterAppId: "1:1:web:master",
  server1ProjectId: "proj-satu",
  others: [{ code: "01", projectId: "proj-satu" }],
  code: "02",
};
const okCfg = { apiKey: "k", projectId: "proj-dua", appId: "1:2:web:x", extra: "z" };

test("parseConfigJson", () => {
  assert.ok(parseConfigJson("").error);
  assert.ok(parseConfigJson("const a = {}").error);
  assert.ok(parseConfigJson("[1]").error);
  assert.deepEqual(parseConfigJson('{"a":1}').config, { a: 1 });
});

test("checkServerConfig: lengkap, field dikenal saja", () => {
  const r = checkServerConfig(okCfg, ctx);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(Object.keys(r.clean).sort(), ["apiKey", "appId", "projectId"]);
  assert.deepEqual(r.ignored, ["extra"]);
});

test("checkServerConfig: tidak lengkap ditolak", () => {
  assert.ok(checkServerConfig({ apiKey: "k", projectId: "p" }, ctx).errors.length);
  assert.ok(checkServerConfig({ apiKey: 1, projectId: "p", appId: "a" }, ctx).errors.length);
});

test("checkServerConfig: menunjuk master ditolak", () => {
  const a = checkServerConfig({ ...okCfg, projectId: "LUDUS-3cc32" }, ctx);
  assert.ok(a.errors.some((e) => /master/i.test(e)));
  const b = checkServerConfig({ ...okCfg, appId: "1:1:web:master" }, ctx);
  assert.ok(b.errors.length);
});

test("checkServerConfig: projectId kembar memberi peringatan, bukan galat", () => {
  const r = checkServerConfig({ ...okCfg, projectId: "proj-satu" }, ctx);
  assert.deepEqual(r.errors, []);
  assert.ok(r.warnings.some((w) => /01/.test(w)));
  const self = checkServerConfig({ ...okCfg, projectId: "proj-satu" }, { ...ctx, code: "01" });
  assert.deepEqual(self.warnings.filter((w) => /sudah dipakai/.test(w)), []);
});

test("checkServerConfig: server 01 tidak boleh ganti projectId", () => {
  const r = checkServerConfig({ ...okCfg, projectId: "proj-lain" }, { ...ctx, code: "01" });
  assert.ok(r.errors.length);
});

test("validateServerMeta dan suggestNextCode", () => {
  assert.deepEqual(validateServerMeta({ code: "02", nama: "Server 2" }), []);
  assert.ok(validateServerMeta({ code: "2", nama: "x" }).length);
  assert.ok(validateServerMeta({ code: "02", nama: " " }).length);
  assert.equal(suggestNextCode(["01", "02"]), "03");
  assert.equal(suggestNextCode([]), "01");
});

test("secretLengthOk: minimal 12 karakter setelah trim", () => {
  assert.equal(secretLengthOk("a".repeat(11)), false);
  assert.equal(secretLengthOk("a".repeat(12)), true);
  assert.equal(secretLengthOk("  " + "a".repeat(11) + "  "), false);
});

test("isValidDocId", () => {
  assert.equal(isValidDocId("bu ani"), true);
  assert.equal(isValidDocId("a/b"), false);
  assert.equal(isValidDocId(".."), false);
  assert.equal(isValidDocId("__x__"), false);
  assert.equal(isValidDocId(""), false);
});

const servers = [
  { code: "02", aktif: true, hasConfig: true },
  { code: "03", aktif: false, hasConfig: true },
];
const goodTeacher = { loginName: " Bu Ani ", password: "p".repeat(12), kode: "k".repeat(12), serverId: "02" };

test("validateTeacherInput: id ternormalisasi dan aturan", () => {
  const r = validateTeacherInput(goodTeacher, servers);
  assert.deepEqual(r.errors, []);
  assert.equal(r.docId, "bu ani");
  assert.equal(r.namaDisplay, "Bu Ani");
  assert.ok(validateTeacherInput({ ...goodTeacher, password: "pendek" }, servers).errors.length);
  assert.ok(validateTeacherInput({ ...goodTeacher, kode: "pendek" }, servers).errors.length);
  assert.ok(validateTeacherInput({ ...goodTeacher, loginName: "a/b" }, servers).errors.length);
  assert.ok(validateTeacherInput({ ...goodTeacher, serverId: "03" }, servers).errors.length);
  assert.ok(validateTeacherInput({ ...goodTeacher, serverId: "09" }, servers).errors.length);
  assert.ok(validateTeacherInput({ ...goodTeacher, serverId: "" }, servers).errors.length);
});

test("buildTeacherDoc: hash PBKDF2 benar dan tanpa rahasia asli", async () => {
  const d = await buildTeacherDoc({ namaDisplay: "Bu Ani", password: goodTeacher.password, kode: goodTeacher.kode, serverId: "02" });
  assert.equal(d.iterasi, PBKDF2_ITERATIONS);
  assert.equal(d.aktif, true);
  assert.equal(d.serverId, "02");
  assert.match(d.salt, /^[0-9a-f]{32}$/);
  assert.notEqual(d.salt, d.kodeSalt);
  assert.equal(await verifySecret(goodTeacher.password, { hash: d.passwordHash, salt: d.salt, iterations: d.iterasi }), true);
  assert.equal(await verifySecret(goodTeacher.kode, { hash: d.kodeHash, salt: d.kodeSalt, iterations: d.iterasi }), true);
  const json = JSON.stringify(d);
  assert.equal(json.includes(goodTeacher.password), false);
  assert.equal(json.includes(goodTeacher.kode), false);
});

test("buildCredentialUpdate: satu pasang bila iterasi sama", async () => {
  const ex = { iterasi: PBKDF2_ITERATIONS };
  const pw = "password-baru-1";
  const u = await buildCredentialUpdate(ex, { password: pw });
  assert.deepEqual(Object.keys(u).sort(), ["passwordHash", "salt"]);
  assert.equal(await verifySecret(pw, { hash: u.passwordHash, salt: u.salt, iterations: PBKDF2_ITERATIONS }), true);
  const k = await buildCredentialUpdate(ex, { kode: "kode-baru-12345" });
  assert.deepEqual(Object.keys(k).sort(), ["kodeHash", "kodeSalt"]);
});

test("buildCredentialUpdate: iterasi beda mewajibkan kedua pasang", async () => {
  await assert.rejects(() => buildCredentialUpdate({ iterasi: 50000 }, { password: "password-baru-1" }));
  await assert.rejects(() => buildCredentialUpdate({}, { kode: "kode-baru-12345" }));
  const both = await buildCredentialUpdate({ iterasi: 50000 }, { password: "password-baru-1", kode: "kode-baru-12345" });
  assert.equal(both.iterasi, PBKDF2_ITERATIONS);
  assert.deepEqual(Object.keys(both).sort(), ["iterasi", "kodeHash", "kodeSalt", "passwordHash", "salt"]);
});

test("buildCredentialUpdate: menolak kosong dan terlalu pendek", async () => {
  const ex = { iterasi: PBKDF2_ITERATIONS };
  await assert.rejects(() => buildCredentialUpdate(ex, {}));
  await assert.rejects(() => buildCredentialUpdate(ex, { password: "pendek" }));
  await assert.rejects(() => buildCredentialUpdate(ex, { kode: "pendek" }));
});

test("redaksi kolom kredensial", () => {
  assert.equal(isSensitiveKey("passwordHash"), true);
  assert.equal(isSensitiveKey("salt"), true);
  assert.equal(isSensitiveKey("kodeHash"), true);
  assert.equal(isSensitiveKey("kodeSalt"), true);
  assert.equal(isSensitiveKey("namaDisplay"), false);
  const r = redactValue({ nama: "a", passwordHash: "x", dalam: { salt: "s", ok: 1 }, daftar: [{ kodeHash: "k" }] });
  assert.equal(r.passwordHash, REDACTED);
  assert.equal(r.dalam.salt, REDACTED);
  assert.equal(r.dalam.ok, 1);
  assert.equal(r.daftar[0].kodeHash, REDACTED);
  const rows = summarizeDoc({ nama: "a", passwordHash: "rahasia", soal: [1, 2], meta: { a: 1 } });
  assert.equal(rows.find((x) => x.key === "passwordHash").text, REDACTED);
  assert.equal(rows.find((x) => x.key === "soal").text, "[2 item]");
  assert.equal(rows.find((x) => x.key === "meta").text, "{1 field}");
  assert.equal(JSON.stringify(rows).includes("rahasia"), false);
});

test("createHashRecord dipakai tanpa mengubah iterasi bawaan", async () => {
  const r = await createHashRecord("x".repeat(12));
  assert.equal(r.iterations, PBKDF2_ITERATIONS);
});
