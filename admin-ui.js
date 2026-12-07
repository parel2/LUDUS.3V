// LUDUS — Pembantu UI panel admin (Tahap 3B). Tanpa alert/confirm bawaan
// browser, tanpa <form> native, tanpa emoji.

export const $ = (sel, root = document) => root.querySelector(sel);

export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

let toastTimer = null;
export function toast(message) {
  let t = document.getElementById("admToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "admToast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2800);
}

/** Menampilkan pesan di elemen .adm-msg. kind: error | ok | warn. text boleh array. */
export function setMsg(el, text, kind = "error") {
  if (!el) return;
  const t = Array.isArray(text) ? text.join("\n") : text;
  el.textContent = t || "";
  el.className = "adm-msg" + (t ? " show adm-" + kind : "");
}

/** Pesan galat Firebase yang mudah dipahami (tidak membocorkan detail teknis). */
export function errorText(e) {
  const code = e && e.code;
  if (code === "permission-denied") {
    return "Ditolak oleh Rules database. Pastikan sesi admin masih sah dan Rules sudah dipublikasikan.";
  }
  if (code === "unavailable" || code === "deadline-exceeded" || (e && e.message === "TIMEOUT")) {
    return "Server tidak terjangkau. Periksa koneksi internet lalu coba lagi.";
  }
  if (code === "unauthenticated") return "Sesi admin tidak sah. Masuk ulang.";
  return (e && e.message) || "Terjadi kesalahan.";
}

/**
 * Dialog modal sendiri. actions = [{ id, label, cls }]. Mengembalikan Promise
 * berisi id tombol yang ditekan (atau null bila Batal/'cancel'). onSubmit(id, root)
 * opsional: bila mengembalikan { error } dialog tetap terbuka dan pesan tampil;
 * bila mengembalikan { value } nilai itu yang di-resolve.
 */
export function showModal({ title, html, actions, onSubmit }) {
  return new Promise((resolve) => {
    const ov = document.createElement("div");
    ov.className = "adm-modal";
    ov.innerHTML =
      '<div class="adm-modal-card" role="dialog" aria-modal="true">' +
      "<h3>" + esc(title) + "</h3>" +
      '<div data-body>' + html + "</div>" +
      '<div class="adm-msg" data-err></div>' +
      '<div class="adm-actions">' +
      actions
        .map((a) => '<button type="button" class="' + esc(a.cls || "btn-outline") + ' adm-btn" data-act="' + esc(a.id) + '">' + esc(a.label) + "</button>")
        .join("") +
      "</div></div>";
    document.body.appendChild(ov);
    const errEl = ov.querySelector("[data-err]");
    const first = ov.querySelector("input, select, textarea");
    if (first) first.focus();

    const close = (v) => {
      ov.remove();
      resolve(v);
    };
    ov.addEventListener("click", async (ev) => {
      const b = ev.target.closest("button[data-act]");
      if (!b) return;
      const act = b.dataset.act;
      if (act === "cancel") return close(null);
      if (!onSubmit) return close(act);
      const all = ov.querySelectorAll("button[data-act]");
      all.forEach((x) => (x.disabled = true));
      try {
        const r = await onSubmit(act, ov);
        if (r && r.error) {
          setMsg(errEl, r.error, "error");
          all.forEach((x) => (x.disabled = false));
          return;
        }
        close(r && r.value !== undefined ? r.value : act);
      } catch (e) {
        setMsg(errEl, errorText(e), "error");
        all.forEach((x) => (x.disabled = false));
      }
    });
  });
}

/** Konfirmasi: message berupa teks atau array paragraf. Resolve true bila disetujui. */
export function confirmDialog({ title, message, confirmLabel = "Lanjut", danger = false }) {
  const paras = Array.isArray(message) ? message : [message];
  return showModal({
    title,
    html: paras.map((p) => "<p>" + esc(p) + "</p>").join(""),
    actions: [
      { id: "cancel", label: "Batal", cls: "btn-outline" },
      { id: "ok", label: confirmLabel, cls: danger ? "btn-danger" : "btn-primary" },
    ],
  }).then((r) => r === "ok");
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    /* lanjut ke cara cadangan */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

/** Tombol Salin dengan animasi kustom (kelas adm-pop + adm-copied, label berubah). */
export function attachCopyButton(btn, getText) {
  const label = btn.textContent;
  btn.addEventListener("click", async () => {
    const ok = await copyText(getText());
    btn.textContent = ok ? "Tersalin" : "Gagal menyalin";
    btn.classList.remove("adm-pop");
    void btn.offsetWidth; // mulai ulang animasi
    btn.classList.add("adm-pop");
    if (ok) btn.classList.add("adm-copied");
    setTimeout(() => {
      btn.textContent = label;
      btn.classList.remove("adm-pop", "adm-copied");
    }, 1800);
  });
}
