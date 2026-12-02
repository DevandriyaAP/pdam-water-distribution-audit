# PDAM Water Distribution Audit Package

Arsip audit independen untuk penelitian **Sistem Pembagian Air Bersih PDAM Saat Musim Kemarau Panjang Berbasis Round Robin & Worst-Fit** beserta simulator web interaktif (*PDAM Water Distribution Simulator*).

> **Catatan Privasi & Publikasi:** Sebelum mengubah visibilitas repository menjadi **Public**, pastikan seluruh anggota Kelompok 10 (**Muhammad Afif Shohibulloh** dan **Devandriya Athallah Putrayana**) telah menyetujui pemuatan nama lengkap dan NIM di dalam berkas naskah `01_PAPER/`.

---

## Struktur Direktori

```text
pdam-water-distribution-audit/
├── 01_PAPER/           # Naskah hasil revisi (.docx & .pdf) + baseline sebelum audit
├── 02_REPORT/          # Laporan pekerjaan Antigravity & ringkasan perubahan
├── 03_SOURCE_CODE/     # Source code simulator React + TypeScript + Vite (siap npm install)
├── 04_SCREENSHOTS/     # Seluruh tangkapan layar antarmuka Gambar 1–11 terbaru
├── 05_TEST_RESULTS/    # Log keluaran aktual lint, build, simulasi, UI, dan audit satuan
├── 06_AUDIT_GUIDE/     # Panduan audit Claude, struktur proyek, manifest, dan checksum SHA-256
├── .gitignore
└── README.md
```

---

## Panduan Singkat Menjalankan Simulator

Lihat petunjuk lengkap di [03_SOURCE_CODE/README.md](./03_SOURCE_CODE/README.md) dan panduan audit di [06_AUDIT_GUIDE/README_CLAUDE_AUDIT.md](./06_AUDIT_GUIDE/README_CLAUDE_AUDIT.md).

```bash
cd 03_SOURCE_CODE
npm install
npm run dev -- --port 5173 --host
```

Buka `http://localhost:5173/` pada peramban. Aplikasi berjalan lokal menggunakan Zustand dan `localStorage` tanpa backend server ataupun variabel lingkungan rahasia (`.env`).

---

## Hal yang Belum Dikonfirmasi / Status Git

- **Tabel 13 (Anggaran):** Realisasi biaya tunai (internet, listrik, pencetakan) dan pemakaian dana kontingensi (`Rp55.000`) tertulis **`Belum dikonfirmasi`** menunggu bukti pengeluaran aktual anggota kelompok.
- **Git & GitHub:** Paket audit ini diarsipkan ke repository GitHub publik `DevandriyaAP/pdam-water-distribution-audit` (branch `main`) agar dapat diaudit langsung oleh Claude. Catatan `Sebagian termitigasi` pada `Paper_Revisi_Audit.docx` (Tabel 14 Risiko No. 6) mencerminkan kondisi awal direktori paper/simulator sebelum pengemasan arsip audit ini dan sengaja tidak diubah demi menjaga keaslian naskah.
