// LUDUS — T-29: penggabungan progress modul saat nilai esai berubah.
//
// Modul MURNI: tanpa impor, tanpa DOM, tanpa Firebase. Dipakai oleh
// guru.js::syncStudentModuleProgress dan bisa dites di Node.
//
// Aturan:
//   - Rumus score SAMA seperti sebelumnya.
//   - completedAt tidak digeser bila modul sudah selesai sebelumnya.
//   - Tidak pernah menghasilkan kunci bernilai undefined (Firestore menolaknya).
//   - changed = true hanya bila score, pendingCount, status, atau completedAt
//     pada entry modul yang cocok benar-benar berbeda.

function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function computeScore(entry, essayPoints) {
  const totalQuestions = Number(entry.totalQuestions) || 0;
  const autoCorrect = Number(entry.correctCount) || 0;
  return totalQuestions > 0
    ? Math.round(((autoCorrect + essayPoints) / totalQuestions) * 100)
    : Number(entry.score) || 0;
}

function mergeEntry(entry, { essayPoints, pendingCount, now }) {
  const score = computeScore(entry, essayPoints);
  const status = pendingCount > 0 ? "menunggu_dinilai" : "selesai";

  let completedAt;
  if (pendingCount > 0) {
    // Masih ada esai belum dinilai: biarkan apa adanya.
    completedAt = entry.completedAt;
  } else if (entry.status === "selesai" && isPositiveNumber(entry.completedAt)) {
    // Sudah selesai sebelumnya: pertahankan tanggal lama.
    completedAt = entry.completedAt;
  } else {
    // Baru berpindah dari menunggu ke selesai, atau completedAt hilang.
    completedAt = now;
  }

  const next = { ...entry, score, pendingCount, status };
  if (completedAt === undefined) {
    delete next.completedAt;
  } else {
    next.completedAt = completedAt;
  }

  const changed =
    entry.score !== next.score ||
    entry.pendingCount !== next.pendingCount ||
    entry.status !== next.status ||
    entry.completedAt !== next.completedAt;

  return { next, changed };
}

export function mergeEssayProgress(progress, moduleId, { essayPoints, pendingCount, now }) {
  const list = Array.isArray(progress) ? progress : [];
  let changed = false;

  const updated = list.map((entry) => {
    if (!entry || entry.moduleId !== moduleId) return entry;
    const result = mergeEntry(entry, { essayPoints, pendingCount, now });
    if (result.changed) changed = true;
    return result.next;
  });

  return { updated, changed };
}
