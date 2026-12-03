# CHANGELOG AUDIT & REVISI FINAL

## [Revisi Ketiga - 2026-12-03]
- **Basis Naskah:** Menggunakan unggahan terbaru pengguna (`Paper_PDAM_Revisi_3.docx`) dengan pelacakan `Gambar B.1` putih, `Tabel 12–16`, `Daftar Pustaka`, `Lampiran 3`, serta pasokan pelunakan prosa berdasarkan `blader/humanizer` v4.0.0.
- **Naskah (`01_PAPER/`):**
  - Mengganti diagram alir berlatar hitam di halaman 9 lama menjadi `Gambar B.1` putih bersih (`04_SCREENSHOTS/00_flowchart_b1.png`).
  - Memperbaiki frasa abstrak menjadi `"78,95% dari total kebutuhan baru"` dan merapikan `Abstrak` + `Abstract` agar muat di halaman 2.
  - Menambahkan catatan `Tabel 12 vs. Tabel 13` (`26.648 L` `rotasi=True` vs `26.211 L` `rotasi=False`).
  - Memperjelas penyebab header `"Simulasi Hari ke-3"` / `H3` (`Header.tsx` + `simStore.ts` `currentDay: day + 1`) pada Gambar 1, 7, 8, dan 9.
  - Memperluas `Tabel 14` (mulai Oktober, bobot `100%`, ketergantungan), mengubah `Tabel 15` ke Rencana Anggaran Akademik (`Rp605.000`, tanpa nota atau klaim varians `52,89%`), serta menambahkan kolom `Penanggung Jawab` & `Ambang Pemicu` pada `Tabel 16`.
  - Menambahkan aturan alokasi minimum terjamin + uji `7–14` hari di Saran Pengembangan, entri repositori GitHub di Daftar Pustaka, dan **Lampiran 3** (ringkasan skrip uji otomatis).
  - Ekspor ulang ke PDF `44` halaman melalui Microsoft Word COM.
- **Kode Sumber (`03_SOURCE_CODE/`):**
  - Menambahkan `scripts/verify_audit.mjs` (`npm run test:audit`) untuk memvalidasi modul produksi `simulation.ts` dan `simStore.ts` langsung via Vite SSR (`AUDIT PASS`).
