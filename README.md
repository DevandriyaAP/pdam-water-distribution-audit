# PDAM Water Distribution Audit Package

Arsip resmi naskah akademik, kode sumber simulator, tangkapan layar, skrip verifikasi otomatis, dan catatan audit untuk penelitian **Sistem Pembagian Air Bersih PDAM Saat Musim Kemarau Panjang Berbasis Round Robin & Worst-Fit** (Kelompok 10, UIN Maulana Malik Ibrahim Malang).

- **Repositori GitHub:** https://github.com/DevandriyaAP/pdam-water-distribution-audit
- **Penyusun:** Muhammad Afif Shohibulloh (240605110091) & Devandriya Athallah Putrayana (240605110107)

## Struktur Direktori

```text
pdam-water-distribution-audit/
├── 01_PAPER/           # Paper_Revisi_Audit.docx & .pdf (44 halaman, Revisi Ketiga) + Paper_Baseline.docx
├── 02_REPORT/          # Laporan audit final & ringkasan kronologis revisi
├── 03_SOURCE_CODE/     # Source code simulator React + TypeScript + Vite & scripts/verify_audit.mjs
├── 04_SCREENSHOTS/     # Flowchart Gambar B.1 putih (00_flowchart_b1.png) & Gambar 1–11
├── 05_TEST_RESULTS/    # Log aktual lint, build, test:audit, simulasi 9 skenario, E2E UI, & unit log check
└── 06_AUDIT_GUIDE/     # Panduan audit, peta struktur proyek, manifest berkas, & checksum SHA-256
```

## Menjalankan Simulator & Uji Otomatis

```bash
cd 03_SOURCE_CODE
npm install
npm run test:audit
npm run dev -- --port 5173 --host
```

## Ringkasan Revisi Ketiga (3 Desember 2026)

- **Abstrak & Abstrak Bahasa Inggris:** Mengoreksi frasa menjadi `78,95% dari total kebutuhan baru` dan menyederhanakan diksi agar terbaca alami.
- **Diagram Alir (`Gambar B.1`):** Mengganti diagram lama berlatar hitam dengan diagram alir berlatar putih bersih disertai keterangan resmi `Gambar B.1`.
- **Tabel 12 vs. Tabel 13:** Menambahkan catatan perbedaan rotasi antrean (`26.648 L` dengan `rotasi=True` pada Tabel 12 vs `26.211 L` dengan `rotasi=False` pada Tabel 13; selisih `437 L`).
- **Keterangan Header `"Simulasi Hari ke-3"` (`H3`) pada Gambar 1, 7, 8, dan 9:** Menjelaskan mekanisme `simStore.ts` (`currentDay: day + 1`) dan `Header.tsx` pasca Hari ke-2 selesai.
- **Tabel 14 (Jadwal), Tabel 15 (Anggaran Akademik), & Tabel 16 (Risiko):** Menambahkan tanggal mulai Oktober, bobot progres (`100%`), dan ketergantungan pada Tabel 14; mengubah Tabel 15 menjadi rencana **anggaran akademik (`Rp605.000`)** tanpa klaim nota maupun varians `52,89%`; menambahkan kolom **Penanggung Jawab** dan **Ambang Pemicu** pada Tabel 16.
- **Saran Pengembangan, Daftar Pustaka, & Lampiran 3:** Menambahkan usulan *minimum guaranteed allocation*, uji `7–14` hari parameter riil, URL lengkap repositori GitHub di Daftar Pustaka, serta ringkasan skrip uji otomatis di Lampiran 3.
