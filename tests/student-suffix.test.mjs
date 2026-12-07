import test from "node:test";
import assert from "node:assert/strict";
import {
  isServerCode,
  appendServerCode,
  splitServerCode,
  validateBasePassword,
} from "../student-suffix.js";
import { hashPassword } from "../auth-helpers.js";

test("isServerCode", () => {
  assert.equal(isServerCode("01"), true);
  assert.equal(isServerCode("99"), true);
  assert.equal(isServerCode("00"), false);
  assert.equal(isServerCode("1"), false);
  assert.equal(isServerCode("123"), false);
  assert.equal(isServerCode("ab"), false);
});

test("appendServerCode menambah kode ke password dasar yang di-trim", () => {
  assert.equal(appendServerCode(" kucing ", "02"), "kucing02");
  assert.throws(() => appendServerCode("kucing", "2"));
});

test("splitServerCode memulihkan dasar dan kode", () => {
  assert.deepEqual(splitServerCode("kucing02"), { base: "kucing", code: "02" });
  assert.equal(splitServerCode("kucing"), null);
  assert.equal(splitServerCode("ab"), null);
  assert.equal(splitServerCode("kucing00"), null);
});

test("hash password lengkap = hash dasar+kode", () => {
  assert.equal(hashPassword(appendServerCode("abcd", "01")), hashPassword("abcd01"));
});

test("validateBasePassword", () => {
  assert.ok(validateBasePassword(""));
  assert.ok(validateBasePassword("abc"));
  assert.equal(validateBasePassword("abcd"), null);
});
