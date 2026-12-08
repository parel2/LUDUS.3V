import test from "node:test";
import assert from "node:assert/strict";
import {
  THROTTLE_KEY,
  DELAYS_SECONDS,
  MAX_DELAY_SECONDS,
  emptyState,
  delayForFailures,
  normalizeState,
  secondsToWait,
  registerFailure,
  registerSuccess,
  loadState,
  saveState,
  clearState,
} from "../login-throttle.js";

// Penyimpanan palsu bergaya sessionStorage.
function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
}

function brokenStorage() {
  const boom = () => {
    throw new Error("storage mati");
  };
  return { getItem: boom, setItem: boom, removeItem: boom };
}

const T0 = 1_000_000;

test("daftar jeda: 0, 0, 5, 15, 30 detik", () => {
  assert.deepEqual(DELAYS_SECONDS, [0, 0, 5, 15, 30]);
  assert.equal(MAX_DELAY_SECONDS, 30);
});

test("delayForFailures naik bertahap lalu bertahan di nilai terakhir", () => {
  assert.equal(delayForFailures(0), 0);
  assert.equal(delayForFailures(1), 0);
  assert.equal(delayForFailures(2), 5);
  assert.equal(delayForFailures(3), 15);
  assert.equal(delayForFailures(4), 30);
  assert.equal(delayForFailures(5), 30);
  assert.equal(delayForFailures(500), 30);
});

test("delayForFailures: masukan aneh dianggap tanpa jeda", () => {
  assert.equal(delayForFailures(-1), 0);
  assert.equal(delayForFailures(1.5), 0);
  assert.equal(delayForFailures("abc"), 0);
  assert.equal(delayForFailures(undefined), 0);
});

test("dua kegagalan pertama tidak memicu jeda", () => {
  let s = emptyState();
  assert.equal(secondsToWait(s, T0), 0);
  s = registerFailure(s, T0);
  assert.equal(s.fails, 1);
  assert.equal(secondsToWait(s, T0), 0);
  s = registerFailure(s, T0);
  assert.equal(s.fails, 2);
  assert.equal(secondsToWait(s, T0), 5); // percobaan ke-3 menunggu 5 detik
});

test("urutan lengkap: 5, lalu 15, lalu 30 detik, dan tetap 30", () => {
  let s = emptyState();
  const waits = [];
  for (let i = 0; i < 7; i++) {
    s = registerFailure(s, T0);
    waits.push(secondsToWait(s, T0));
  }
  assert.deepEqual(waits, [0, 5, 15, 30, 30, 30, 30]);
});

test("jeda berkurang seiring waktu dan habis tepat pada waktunya", () => {
  let s = emptyState();
  s = registerFailure(s, T0);
  s = registerFailure(s, T0); // jeda 5 detik
  assert.equal(secondsToWait(s, T0), 5);
  assert.equal(secondsToWait(s, T0 + 1000), 4);
  assert.equal(secondsToWait(s, T0 + 4500), 1); // pembulatan ke atas
  assert.equal(secondsToWait(s, T0 + 5000), 0);
  assert.equal(secondsToWait(s, T0 + 60_000), 0);
});

test("kegagalan setelah jeda habis tetap menaikkan hitungan", () => {
  let s = emptyState();
  s = registerFailure(s, T0);
  s = registerFailure(s, T0); // fails 2, jeda 5
  const later = T0 + 6000;
  assert.equal(secondsToWait(s, later), 0);
  s = registerFailure(s, later); // fails 3, jeda 15
  assert.equal(s.fails, 3);
  assert.equal(secondsToWait(s, later), 15);
});

test("registerSuccess mengembalikan keadaan kosong", () => {
  assert.deepEqual(registerSuccess(), { fails: 0, until: 0 });
});

test("secondsToWait dibatasi jeda terpanjang bila until rusak atau jam bergeser", () => {
  const rusak = { fails: 9, until: T0 + 10 * 60 * 60 * 1000 };
  assert.equal(secondsToWait(rusak, T0), MAX_DELAY_SECONDS);
});

test("secondsToWait: waktu bukan angka = tanpa jeda", () => {
  const s = { fails: 3, until: T0 + 15_000 };
  assert.equal(secondsToWait(s, NaN), 0);
  assert.equal(secondsToWait(s, undefined), 0);
});

test("normalizeState menolak data rusak", () => {
  assert.deepEqual(normalizeState(null), emptyState());
  assert.deepEqual(normalizeState("x"), emptyState());
  assert.deepEqual(normalizeState({ fails: -1, until: 0 }), emptyState());
  assert.deepEqual(normalizeState({ fails: 1.5, until: 0 }), emptyState());
  assert.deepEqual(normalizeState({ fails: 2, until: -5 }), emptyState());
  assert.deepEqual(normalizeState({ fails: 2, until: Infinity }), emptyState());
  assert.deepEqual(normalizeState({ fails: 2, until: T0 }), { fails: 2, until: T0 });
});

test("saveState lalu loadState mengembalikan keadaan yang sama", () => {
  const st = fakeStorage();
  const s = registerFailure(registerFailure(emptyState(), T0), T0);
  assert.equal(saveState(st, s), true);
  assert.ok(THROTTLE_KEY in st.data);
  assert.deepEqual(loadState(st), s);
});

test("loadState: kosong, JSON rusak, atau bentuk salah = keadaan kosong", () => {
  assert.deepEqual(loadState(fakeStorage()), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [THROTTLE_KEY]: "{bukan json" })), emptyState());
  assert.deepEqual(loadState(fakeStorage({ [THROTTLE_KEY]: "123" })), emptyState());
  assert.deepEqual(
    loadState(fakeStorage({ [THROTTLE_KEY]: JSON.stringify({ fails: "x" }) })),
    emptyState()
  );
});

test("clearState menghapus penghitung (login berhasil)", () => {
  const st = fakeStorage();
  saveState(st, registerFailure(registerFailure(emptyState(), T0), T0));
  assert.equal(clearState(st), true);
  assert.deepEqual(loadState(st), emptyState());
});

test("penyimpanan yang melempar galat tidak pernah mengunci admin", () => {
  const st = brokenStorage();
  assert.deepEqual(loadState(st), emptyState());
  assert.equal(saveState(st, registerFailure(emptyState(), T0)), false);
  assert.equal(clearState(st), false);
  assert.equal(secondsToWait(loadState(st), T0), 0);
});

test("pesan jeda tidak bergantung pada nama: modul tidak menerima nama sama sekali", () => {
  // Keadaan hanya {fails, until}; tidak ada nama/password/kode yang disimpan.
  const s = registerFailure(registerFailure(emptyState(), T0), T0);
  assert.deepEqual(Object.keys(s).sort(), ["fails", "until"]);
});
