import test from "node:test";
import assert from "node:assert/strict";
import { localKeysToClear, clearResetStorage } from "../reset-storage.js";

const fake = (obj) => {
  const m = new Map(Object.entries(obj));
  return { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, removeItem: (k) => m.delete(k), has: (k) => m.has(k) };
};

test("hanya draf kuis yang dihapus; kunci ludus.* tidak pernah", () => {
  assert.deepEqual(localKeysToClear(["quizDraft:u1:m1", "ludus.activeServer", "ludus.teacherCache", "lain"]), ["quizDraft:u1:m1"]);
});
test("clearResetStorage menjaga kunci ludus.* dan kunci asing", () => {
  const local = fake({ "quizDraft:a:b": "1", "ludus.activeServer": "x", "ludus.teacherCache": "y", asing: "z" });
  const session = fake({ user: "1", activeModule: "1", ludusAdminSession: "keep", "ludus.adminSession": "keep" });
  clearResetStorage(local, session);
  assert.equal(local.has("quizDraft:a:b"), false);
  assert.ok(local.has("ludus.activeServer") && local.has("ludus.teacherCache") && local.has("asing"));
  assert.equal(session.has("user"), false);
  assert.ok(session.has("ludus.adminSession"));
});
