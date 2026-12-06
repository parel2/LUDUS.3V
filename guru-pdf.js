import "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs";

const pdfjsLib = globalThis.pdfjsLib;
if (pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";
}

const pickerHost = document.getElementById("pdfMaterialPicker");
const materiTextarea = document.getElementById("promptMateri");

if (!pickerHost || !materiTextarea) {
  console.warn("PDF material picker tidak dapat diinisialisasi: elemen tidak ditemukan.");
} else {
  pickerHost.innerHTML = `
    <div id="pdfDropZone" style="border:2px dashed var(--primary);border-radius:var(--radius);padding:14px;text-align:center;background:var(--primary-light);cursor:pointer;">
      <input type="file" id="pdfMaterialInput" accept="application/pdf,.pdf" style="display:none">
      <strong>📄 Upload atau drop materi PDF</strong>
      <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">PDF maksimal 10 MB. Teks akan diekstrak ke kolom materi.</div>
    </div>
    <div id="pdfMaterialStatus" class="error-msg" style="margin-top:10px;margin-bottom:0;"></div>
  `;

  const input = document.getElementById("pdfMaterialInput");
  const dropZone = document.getElementById("pdfDropZone");
  const status = document.getElementById("pdfMaterialStatus");

  const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.style.display = message ? "block" : "none";
    status.style.background = isError ? "var(--error-light)" : "var(--success-light)";
    status.style.color = isError ? "#c0392b" : "var(--success-dark)";
  };

  const cleanPdfText = (text) => text
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  async function processPdf(file) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setStatus("File harus berformat PDF.", true);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setStatus("Ukuran PDF melebihi batas 10 MB.", true);
      return;
    }
    if (!pdfjsLib) {
      setStatus("Pustaka PDF belum siap. Muat ulang halaman lalu coba lagi.", true);
      return;
    }

    setStatus(`⏳ Membaca "${file.name}"...`);
    input.disabled = true;

    try {
      const bytes = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      const pageTexts = [];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => typeof item.str === "string" ? item.str : "")
          .join(" ");
        pageTexts.push(pageText);
        setStatus(`⏳ Membaca ${file.name} — halaman ${pageNumber}/${pdf.numPages}...`);
      }

      const extracted = cleanPdfText(pageTexts.join("\n\n"));
      if (!extracted) {
        setStatus("PDF tidak menghasilkan teks yang dapat dibaca. PDF mungkin berupa hasil scan/gambar.", true);
        return;
      }

      const heading = `MATERI PDF: ${file.name}\n\n`;
      materiTextarea.value = materiTextarea.value.trim()
        ? `${materiTextarea.value.trim()}\n\n${heading}${extracted}`
        : `${heading}${extracted}`;

      setStatus(`✔ Berhasil membaca ${pdf.numPages} halaman dari ${file.name}. Teks dapat diperiksa dan diedit di kolom materi.`);
    } catch (error) {
      console.error("Gagal membaca PDF:", error);
      setStatus("PDF gagal dibaca. Pastikan PDF tidak rusak atau dilindungi kata sandi.", true);
    } finally {
      input.disabled = false;
      input.value = "";
    }
  }

  dropZone.addEventListener("click", () => input.click());
  input.addEventListener("change", () => processPdf(input.files?.[0]));

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventEventDefault?.();
      event.preventDefault();
      dropZone.style.background = "var(--accent-light)";
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.style.background = "var(--primary-light)";
    });
  });

  dropZone.addEventListener("drop", (event) => {
    processPdf(event.dataTransfer?.files?.[0]);
  });
}
