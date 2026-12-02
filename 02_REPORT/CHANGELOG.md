# Changelog — PDAM Water Distribution Paper & Simulator

Dokumentasi riwayat perubahan berdasarkan berkas dan catatan eksekusi yang teramati pada direktori kerja `D:\pdam\` dan `pdam-simulator\`:

## [Audit Archive Package] — 3 Desember 2026
- Menyiapkan struktur paket audit siap-Git di `D:\pdam\New\pdam-water-distribution-audit\` (`01_PAPER` s.d. `06_AUDIT_GUIDE`) tanpa mengubah isi naskah revisi maupun source code simulator.
- Menghasilkan ekspor PDF (`Paper_Revisi_Audit.pdf`, 37 halaman) langsung dari `Paper_Revisi_Audit.docx`.
- Menangkap ulang keluaran aktual untuk `npm run lint`, `npm run build`, simulasi Model Dasar, Quantum + Rotasi, benchmark 9 skenario, E2E Puppeteer pada `http://localhost:5173/`, dan pemeriksaan string `"liter liter"` ke `05_TEST_RESULTS/`.

## [Revisi Tahap 2 / Audit Konsistensi] — 2–3 Desember 2026
- **Naskah (`Kelompok 10_Sistem Pembagian Air Bersih PDAM_Revisi_Audit.docx`):**
  - Menambahkan **Abstrak** (178 kata) + **5 kata kunci** pada halaman 2 setelah sampul dan sebelum `A. Pendahuluan` (B.6).
  - Merevisi **Subbab B.1** agar secara tegas menyatakan data bersifat ilustratif/simulasi terkontrol, bukan dataset resmi BMKG, BPS, maupun laporan operasional PDAM (B.1).
  - Memperbarui deskripsi **Gambar 3** agar membedakan kapasitas maksimum (`3.000 / 4.000 / 6.000 L`) dan stok awal (`2.000 / 4.000 / 6.000 L`) sesuai Tabel 1 (B.4).
  - Mengganti `Gambar 1–11` dari tangkapan layar live localhost terbaru untuk menghapus bug `"liter liter"` lama di `Gambar 5` & `Gambar 6` (B.5) dan menampilkan kesembilan baris komparasi penuh di `Gambar 11`.
  - Memperluas **Tabel 13** menjadi 7 kolom (`Estimasi Biaya`, `Realisasi Biaya`, `Selisih`), mengisi pengeluaran tunai yang belum terkonfirmasi sebagai `"Belum dikonfirmasi"`, mencatat rumus selisih, serta meluruskan istilah biaya langsung `Rp550.000` vs total anggaran `Rp605.000` (B.2).
  - Menjaga keutuhan halaman **Tabel 14** agar keterangan tepat di bawah baris ke-6 sebelum `F. Kesimpulan` (B.3) dan memperbarui status **Risiko No. 6** menjadi **`Sebagian termitigasi`** secara faktual (B.7).
  - Menambahkan paragraf **Saran Pengembangan Lanjutan** (rentang simulasi 7–14 hari dan variasi parameter) di akhir `F. Kesimpulan`.
- **Simulator (`pdam-simulator`):**
  - `src/index.css`: menambahkan `@config "../tailwind.config.js";` agar utility warna `primary-*`, `water-*`, dan animasi kustom bekerja di Tailwind CSS v4.
  - `src/pages/RiwayatPage.tsx`: memperbaiki kartu ringkasan `Total Tunggakan` menjadi `Tunggakan Akhir` (`sorted[0]?.totalBacklog ?? 0`) agar tidak menghitung ganda tunggakan antarperiode.

## [Revisi Tahap 1] — 1 Desember 2026 (`Kelompok 10_Sistem Pembagian Air Bersih PDAM_Revisi.docx`)
- Menambahkan sitasi in-text (`Silberschatz et al., 2018`; `WHO, 2023`; `Vieira et al., 2020`; `Xavier et al., 2019`), perbaikan typo (`Memnuhi` -> `Memenuhi`, duplikasi paragraf, rujukan tabel).
- Menambahkan dukungan **quantum 2.000 L**, **rotasi antrean harian**, strategi **First-Fit & Best-Fit**, dan fungsi `compareAllStrategies` pada `src/algorithms/simulation.ts` serta halaman `SimulasiPage.tsx`, `AnalisisPage.tsx`, dan `PengaturanPage.tsx`.
- Menambahkan Subbab `E. Tata Kelola Proyek` (Tabel 12–14).

## [Draf Awal & Implementasi Dasar] — 4–12 November 2026
- Penyusunan model konseptual 2 hari awal dan implementasi aplikasi React + TypeScript dasar (`Kelompok 10_..._Final.docx` & `Kelompok 10_..._Revisi_Final.docx`).
