import test from "node:test";
import assert from "node:assert/strict";
import { mergeEssayProgress } from "../progress-merge.js";

const NOW = 9999;

function hasUndefinedValue(obj) {
  return Object.values(obj).some((v) => v === undefined);
}

test("perpindahan dari menunggu ke selesai mengisi completedAt dengan now", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 6, score: 60, pendingCount: 2, status: "menunggu_dinilai", completedAt: 100 },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 2, pendingCount: 0, now: NOW });
  assert.equal(changed, true);
  assert.equal(updated[0].status, "selesai");
  assert.equal(updated[0].pendingCount, 0);
  assert.equal(updated[0].score, 80);
  assert.equal(updated[0].completedAt, NOW);
});

test("entry yang sudah selesai mempertahankan completedAt walau now berbeda", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 7, score: 70, pendingCount: 0, status: "selesai", completedAt: 1000 },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 1, pendingCount: 0, now: NOW });
  assert.equal(updated[0].completedAt, 1000);
  assert.equal(updated[0].score, 80);
  assert.equal(changed, true); // score berubah dari 70 ke 80, tetapi completedAt tetap
});

test("completedAt hilang pada entry selesai diisi now", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 8, score: 80, pendingCount: 0, status: "selesai" },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 0, pendingCount: 0, now: NOW });
  assert.equal(updated[0].completedAt, NOW);
  assert.equal(changed, true);
});

test("completedAt bukan angka positif pada entry selesai diisi now", () => {
  for (const bad of ["1000", 0, -5, NaN, null]) {
    const progress = [
      { moduleId: "m1", totalQuestions: 10, correctCount: 8, score: 80, pendingCount: 0, status: "selesai", completedAt: bad },
    ];
    const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 0, pendingCount: 0, now: NOW });
    assert.equal(updated[0].completedAt, NOW, `completedAt ${String(bad)} harus diganti now`);
    assert.equal(changed, true);
  }
});

test("pendingCount lebih dari 0 tidak mengubah completedAt", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 5, score: 50, pendingCount: 2, status: "menunggu_dinilai", completedAt: 500 },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 0.5, pendingCount: 1, now: NOW });
  assert.equal(updated[0].completedAt, 500);
  assert.equal(updated[0].status, "menunggu_dinilai");
  assert.equal(updated[0].pendingCount, 1);
  assert.equal(updated[0].score, 55);
  assert.equal(changed, true);
});

test("entry modul lain tidak berubah", () => {
  const other = { moduleId: "m2", totalQuestions: 5, correctCount: 1, score: 20, pendingCount: 0, status: "selesai", completedAt: 42 };
  const progress = [
    other,
    { moduleId: "m1", totalQuestions: 10, correctCount: 6, score: 60, pendingCount: 1, status: "menunggu_dinilai", completedAt: 100 },
  ];
  const { updated } = mergeEssayProgress(progress, "m1", { essayPoints: 1, pendingCount: 0, now: NOW });
  assert.equal(updated[0], other); // objek yang sama, tidak disentuh
  assert.deepEqual(updated[0], { moduleId: "m2", totalQuestions: 5, correctCount: 1, score: 20, pendingCount: 0, status: "selesai", completedAt: 42 });
});

test("hasil identik memberi changed false", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 7, score: 80, pendingCount: 0, status: "selesai", completedAt: 1000 },
    { moduleId: "m2", totalQuestions: 5, correctCount: 1, score: 20, pendingCount: 0, status: "selesai", completedAt: 42 },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 1, pendingCount: 0, now: NOW });
  assert.equal(changed, false);
  assert.deepEqual(updated, progress);
});

test("memanggil dua kali berturut-turut: panggilan kedua changed false", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 6, score: 60, pendingCount: 1, status: "menunggu_dinilai", completedAt: 100 },
  ];
  const first = mergeEssayProgress(progress, "m1", { essayPoints: 2, pendingCount: 0, now: NOW });
  assert.equal(first.changed, true);
  const second = mergeEssayProgress(first.updated, "m1", { essayPoints: 2, pendingCount: 0, now: NOW + 5000 });
  assert.equal(second.changed, false);
  assert.equal(second.updated[0].completedAt, NOW);
});

test("rumus score: totalQuestions 0 memakai score lama", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 0, correctCount: 3, score: 55, pendingCount: 0, status: "selesai", completedAt: 1000 },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 2, pendingCount: 0, now: NOW });
  assert.equal(updated[0].score, 55);
  assert.equal(changed, false);
});

test("rumus score: totalQuestions lebih dari 0 dibulatkan", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 8, correctCount: 5, score: 0, pendingCount: 1, status: "menunggu_dinilai", completedAt: 100 },
  ];
  const { updated } = mergeEssayProgress(progress, "m1", { essayPoints: 1.5, pendingCount: 1, now: NOW });
  assert.equal(updated[0].score, 81); // (5 + 1.5) / 8 * 100 = 81.25
});

test("rumus score: score bukan angka menjadi 0 bila totalQuestions 0", () => {
  const progress = [
    { moduleId: "m1", totalQuestions: 0, correctCount: 0, score: "abc", pendingCount: 0, status: "selesai", completedAt: 1000 },
  ];
  const { updated, changed } = mergeEssayProgress(progress, "m1", { essayPoints: 0, pendingCount: 0, now: NOW });
  assert.equal(updated[0].score, 0);
  assert.equal(changed, true);
});

test("tidak ada kunci bernilai undefined di hasil", () => {
  // Entry menunggu tanpa completedAt: kunci tidak boleh ditambahkan.
  const noKey = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 5, score: 50, pendingCount: 2, status: "menunggu_dinilai" },
  ];
  const r1 = mergeEssayProgress(noKey, "m1", { essayPoints: 0.5, pendingCount: 1, now: NOW });
  assert.equal("completedAt" in r1.updated[0], false);
  assert.equal(hasUndefinedValue(r1.updated[0]), false);

  // Entry dengan completedAt undefined eksplisit: kunci dibuang.
  const explicitUndefined = [
    { moduleId: "m1", totalQuestions: 10, correctCount: 5, score: 50, pendingCount: 2, status: "menunggu_dinilai", completedAt: undefined },
  ];
  const r2 = mergeEssayProgress(explicitUndefined, "m1", { essayPoints: 0.5, pendingCount: 1, now: NOW });
  assert.equal("completedAt" in r2.updated[0], false);
  assert.equal(hasUndefinedValue(r2.updated[0]), false);

  // Selesai: completedAt selalu terisi angka.
  const r3 = mergeEssayProgress(noKey, "m1", { essayPoints: 2, pendingCount: 0, now: NOW });
  assert.equal(r3.updated[0].completedAt, NOW);
  assert.equal(hasUndefinedValue(r3.updated[0]), false);
});

test("progress bukan array atau moduleId tidak ada: tidak ada perubahan", () => {
  assert.deepEqual(mergeEssayProgress(undefined, "m1", { essayPoints: 0, pendingCount: 0, now: NOW }), { updated: [], changed: false });
  const progress = [{ moduleId: "m2", score: 10 }];
  const res = mergeEssayProgress(progress, "m1", { essayPoints: 0, pendingCount: 0, now: NOW });
  assert.equal(res.changed, false);
  assert.deepEqual(res.updated, progress);
});
