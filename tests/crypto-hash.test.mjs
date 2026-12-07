// Uji unit crypto-hash.js (Node). Jalankan: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import {
  createHashRecord,
  pbkdf2Hex,
  verifySecret,
  canonSecret,
  PBKDF2_ITERATIONS,
} from "../crypto-hash.js";
import { hashPassword } from "../auth-helpers.js";

const SALT = "000102030405060708090a0b0c0d0e0f";

test("pbkdf2Hex sama dengan implementasi acuan node:crypto", async () => {
  const got = await pbkdf2Hex("rahasia123", SALT, 100000);
  const ref = pbkdf2Sync("rahasia123", Buffer.from(SALT, "hex"), 100000, 32, "sha256").toString("hex");
  assert.equal(got, ref);
  assert.equal(got, "d4ff3190b37c8ce72aa35503e7522dfa7adde1e096d6d760c6644633294decf1");
});

test("createHashRecord: bentuk, salt acak, verifikasi benar/salah", async () => {
  const a = await createHashRecord("contoh-uji-12345");
  const b = await createHashRecord("contoh-uji-12345");
  assert.match(a.hash, /^[0-9a-f]{64}$/);
  assert.match(a.salt, /^[0-9a-f]{32}$/);
  assert.equal(a.iterations, PBKDF2_ITERATIONS);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
  assert.equal(await verifySecret("contoh-uji-12345", a), true);
  assert.equal(await verifySecret("contoh-uji-12346", a), false);
});

test("rahasia di-trim dan dinormalisasi NFC", async () => {
  const r = await createHashRecord("  kata-sandi-uji  ");
  assert.equal(await verifySecret("kata-sandi-uji", r), true);
  assert.equal(canonSecret("e\u0301"), "\u00e9");
});

test("hash lama (tanpa salt, awalan h) tetap dikenali", async () => {
  const old = { hash: hashPassword("passlama") };
  assert.equal(await verifySecret("passlama", old), true);
  assert.equal(await verifySecret("lain", old), false);
});

test("data rusak mengembalikan false, tidak melempar", async () => {
  assert.equal(await verifySecret("x", null), false);
  assert.equal(await verifySecret("x", {}), false);
  assert.equal(await verifySecret("x", { hash: "zzzz", salt: "nothex" }), false);
  assert.equal(await verifySecret("x", { hash: "abc", salt: SALT, iterations: 5 }), false);
  assert.equal(await verifySecret("x", { hash: "bukanhashlama" }), false);
});
