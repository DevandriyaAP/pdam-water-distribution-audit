# Panduan Audit Independen Paket PDAM

Titik masuk pemeriksaan konsistensi antara naskah akademik (`01_PAPER/`), implementasi simulator (`03_SOURCE_CODE/`), gambar (`04_SCREENSHOTS/`), serta log pengujian (`05_TEST_RESULTS/`).

- **Repositori GitHub:** https://github.com/DevandriyaAP/pdam-water-distribution-audit
- **Penyusun:** Kelompok 10 — Muhammad Afif Shohibulloh (240605110091) & Devandriya Athallah Putrayana (240605110107)
- **Dokumen Terbaru:** `01_PAPER/Paper_Revisi_Audit.docx` & `01_PAPER/Paper_Revisi_Audit.pdf` (`44` halaman, Revisi Ketiga).

## Pemeriksaan Cepat

```bash
cd 03_SOURCE_CODE
npm install
npm run lint
npm run build
npm run test:audit
```

## Peta Uji & Catatan Tata Kelola

- `03_SOURCE_CODE/scripts/verify_audit.mjs` (`npm run test:audit`) menguji kesesuaian `simulateDay`, `compareAllStrategies`, konservasi air, unit string log, dan `useSimStore.currentDay = 3` pasca Hari ke-2.
- `04_SCREENSHOTS/00_flowchart_b1.png` merupakan diagram alir putih (`Gambar B.1`), melengkapi `01`–`12` untuk Gambar 1–11.
- `Tabel 15` berstatus **Rencana Anggaran Akademik (`Rp605.000`)** tanpa lampiran bukti transaksi atau klaim varians biaya (`52,89%`).
