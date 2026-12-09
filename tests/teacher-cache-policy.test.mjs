import test from "node:test";
import assert from "node:assert/strict";
import {
  shouldRefreshTeacherCache,
  LOGIN_SOURCE_ONLINE,
  LOGIN_SOURCE_OFFLINE,
} from "../teacher-cache-policy.js";

test("login online memperbarui cache (savedAt ditulis)", () => {
  assert.equal(shouldRefreshTeacherCache(LOGIN_SOURCE_ONLINE), true);
  assert.equal(shouldRefreshTeacherCache("online"), true);
});

test("login offline TIDAK memperbarui cache (batas 7 hari tidak bergeser)", () => {
  assert.equal(shouldRefreshTeacherCache(LOGIN_SOURCE_OFFLINE), false);
  assert.equal(shouldRefreshTeacherCache("offline"), false);
});

test("sumber tak dikenal dianggap tidak boleh memperbarui (gagal aman)", () => {
  for (const v of [undefined, null, "", "Online", "ONLINE", "onlin", 0, true, {}]) {
    assert.equal(shouldRefreshTeacherCache(v), false, `nilai ${String(v)}`);
  }
});

test("dua konstanta sumber berbeda", () => {
  assert.notEqual(LOGIN_SOURCE_ONLINE, LOGIN_SOURCE_OFFLINE);
});
