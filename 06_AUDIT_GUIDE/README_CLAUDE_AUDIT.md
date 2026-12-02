# Panduan Audit Independen untuk Claude

Dokumen ini merupakan titik masuk utama (*audit briefing*) untuk memeriksa konsistensi antara naskah akademik, implementasi algoritma, tangkapan layar aplikasi, serta klaim pada laporan pekerjaan Antigravity.

---

## 1. Identitas & Dokumen Utama

- **Judul Penelitian:** Sistem Pembagian Air Bersih PDAM Saat Musim Kemarau Panjang Berbasis Round Robin & Worst-Fit
- **Penyusun:** Kelompok 10 — Muhammad Afif Shohibulloh (240605110091) & Devandriya Athallah Putrayana (240605110107)
- **Dokumen Revisi Terbaru:**
  - [01_PAPER/Paper_Revisi_Audit.docx](../01_PAPER/Paper_Revisi_Audit.docx) (naskah utama hasil revisi)
  - [01_PAPER/Paper_Revisi_Audit.pdf](../01_PAPER/Paper_Revisi_Audit.pdf) (ekspor PDF 37 halaman dari Word COM untuk inspeksi tata letak halaman demi halaman)
  - [01_PAPER/Paper_Baseline.docx](../01_PAPER/Paper_Baseline.docx) (dokumen baseline pra-audit untuk pembandingan *diff*)
- **Laporan Kerja & Riwayat Perubahan:**
  - [02_REPORT/ANTIGRAVITY_REVISION_REPORT.md](../02_REPORT/ANTIGRAVITY_REVISION_REPORT.md)
  - [02_REPORT/CHANGELOG.md](../02_REPORT/CHANGELOG.md)

---

## 2. Struktur Direktori Paket Audit

- `01_PAPER/` — Dokumen Word revisi terbaru, PDF hasil ekspor, dan DOCX baseline.
- `02_REPORT/` — Laporan pekerjaan Antigravity dan catatan kronologis revisi.
- `03_SOURCE_CODE/` — Source code simulator lengkap beserta konfigurasi Vite/Tailwind/TS dan `package-lock.json`.
- `04_SCREENSHOTS/` — Sebelas gambar PNG terbaru yang tertanam pada Bab D (`Gambar 1` s.d. `Gambar 11`).
- `05_TEST_RESULTS/` — Log keluaran nyata dari `lint`, `build`, simulasi Model Dasar, Quantum + Rotasi, 9 kombinasi strategi, E2E UI live, dan inspeksi bug satuan ganda.
- `06_AUDIT_GUIDE/` — Panduan audit ini, peta struktur, manifest berkas, dan checksum SHA-256.

---

## 3. Cara Menjalankan Simulator Secara Lokal

```bash
cd 03_SOURCE_CODE
npm install
npm run dev -- --port 5173 --host
```

Kemudian akses `http://localhost:5173/`. Data awal default mengikuti data skenario paper dan tersimpan di `localStorage` (`pdam-sim-storage`). Gunakan tombol **Preset: Model Dasar Paper** atau **Preset: Revisi Quantum 2.000 L + Rotasi** pada menu **Simulasi Distribusi** untuk memverifikasi ulang perhitungan.

---

## 4. Berkas Algoritma Utama yang Perlu Diaudit

1. **`03_SOURCE_CODE/src/algorithms/simulation.ts`**:
   - `selectBlock`: implementasi Worst-Fit, First-Fit, Best-Fit dengan tie-breaker alfabetis nama blok (`A < B < C`).
   - `distributeSupply`: pengisian ulang pasokan ke blok secara berurutan sesuai array blok input tanpa melampaui `maxCapacity`.
   - `getRotatedQueue`: penggeseran indeks awal antrean harian `(Math.max(1, day) - 1) % sorted.length`.
   - `simulateDay`: cabang model dasar (`quantum <= 0`, satu putaran penuh) dan cabang multi-putaran (`quantum > 0`) dengan batas penghentian `failedSinceLastAlloc` & `maxRounds = 200`.
   - `compareAllStrategies`: menjalankan kesembilan kombinasi skema Round Robin dan strategi blok untuk Hari 1–2 (`Tabel 11`).
   - `fmtL`: pemformat log `"10.000 liter"` (sumber bug lama `"liter liter"` yang telah diperbaiki).
2. **`03_SOURCE_CODE/src/store/simStore.ts`**: state default, logika carry-over tunggakan harian (`backlogAfter`), serta konfigurasi Hari 1 & Hari 2.
3. **Perubahan UI oleh Antigravity**:
   - `03_SOURCE_CODE/src/index.css`: penambahan `@config "../tailwind.config.js";` untuk kompatibilitas Tailwind CSS v4.
   - `03_SOURCE_CODE/src/pages/RiwayatPage.tsx`: perubahan kartu `Total Tunggakan` menjadi `Tunggakan Akhir` (`sorted[0]?.totalBacklog ?? 0`).

---

## 5. Daftar Screenshot (`04_SCREENSHOTS/`) & Pemetaan ke Paper

| No. Gambar Paper | Nama Berkas | Halaman & Kondisi yang Ditampilkan |
| :--- | :--- | :--- |
| Gambar 1 | `01_dashboard.png` | Dashboard setelah Hari 2 Model Dasar (`stok 2.000 L`, `tunggakan 4.000 L`) |
| Gambar 2 | `02_data_wilayah.png` | Data Wilayah kondisi awal (`total kebutuhan 13.000 L`, `tunggakan 0 L`) |
| Gambar 3 | `03_blok_persediaan.png` | Blok Persediaan kondisi awal (`A: 2.000/3.000 L`, `B: 4.000/4.000 L`, `C: 6.000/6.000 L`, `12.000/13.000 L`) |
| Gambar 4 | `04_simulasi_awal.png` | Halaman Simulasi Distribusi sebelum Hari 1 (panel kontrol & antrean `1..4`) |
| Gambar 5 | `05_simulasi_hari1_hasil.png` | Hasil Hari 1 Model Dasar + log bebas `"liter liter"` |
| Gambar 6 | `06_simulasi_hari2_hasil.png` | Hasil Hari 2 Model Dasar + log bebas `"liter liter"` |
| Gambar 7 | `07_riwayat_simulasi.png` | Riwayat Simulasi Model Dasar (`Tunggakan Akhir: 4.000 L`, `68%`, detail Hari 2 terbuka) |
| Gambar 8 | `08_analisis.png` | Halaman Analisis Model Dasar (`79%` kebutuhan unik, grafik & radar lengkap) |
| Gambar 9 | `09_pengaturan.png` | Halaman Pengaturan parameter simulasi & ekspor CSV |
| Gambar 10 | `11_simulasi_quantum.png` | Hasil Hari 2 skema revisi (`Quantum 2.000 L + Rotasi`, `W4: 1.000 L`, stok akhir `0 L`) |
| Gambar 11 | `12_komparasi_algoritma.png` | Tabel komparasi otomatis 9 baris lengkap hingga baris ke-9 (`Best-Fit`) |

*(Catatan: `10_dashboard_after.png` dari draf 12 November 2026 tidak digunakan dalam `Paper_Revisi_Audit.docx` dan tidak disertakan.)*

---

## 6. Ringkasan Hasil Pengujian (`05_TEST_RESULTS/`)

- `01_lint_output.txt` — `oxlint`: `0` error (`13` warning pra-existing).
- `02_build_output.txt` — `tsc -b && vite build`: berhasil (`exit code 0`).
- `03_model_dasar_test.txt` — Eksekusi langsung `simulateDay` Model Dasar Hari 1 & 2 cocok dengan Tabel 3 & Tabel 6.
- `04_quantum_rotasi_test.txt` — Eksekusi langsung `simulateDay` Quantum `2.000 L` + Rotasi Hari 1 & 2 cocok dengan Tabel 7–10.
- `05_nine_scenarios_benchmark.txt` — Eksekusi langsung `compareAllStrategies` menghasilkan 9/9 baris identik dengan Tabel 11.
- `06_live_ui_e2e_test.txt` — Pengujian browser Puppeteer terhadap `http://localhost:5173/` (`0` console error, `0` page error).
- `07_unit_string_bug_check.txt` — Verifikasi `0` kemunculan `"liter liter"` & `"Blok Blok"` di log, DOM, kode sumber, dan `.docx`.

---

## 7. Hal yang Belum Selesai & Peringatan Penting

1. **Realisasi Biaya (Tabel 13):** Kolom `Realisasi Biaya` dan `Selisih` untuk internet, listrik, pencetakan, dana kontingensi (`Rp55.000`), dan Total masih bernilai **`Belum dikonfirmasi`** karena pengguna belum menyerahkan catatan pengeluaran aktual.
2. **Git & GitHub:** Paket audit di `D:\pdam\New\pdam-water-distribution-audit\` diinisialisasi ke branch `main` dan diunggah ke GitHub repository `DevandriyaAP/pdam-water-distribution-audit`. Status `Sebagian termitigasi` pada `Paper_Revisi_Audit.docx` (Tabel 14 Risiko No. 6) tetap dipertahankan karena merujuk kondisi repositori proyek asli saat penyusunan paper dan sengaja tidak dimodifikasi ulang selama tahap pengarsipan audit.
3. **Persetujuan Privasi (Repository Public):** Dokumen pada `01_PAPER/` mencantumkan nama lengkap dan NIM kedua mahasiswa penyusun (`Muhammad Afif Shohibulloh / 240605110091` dan `Devandriya Athallah Putrayana / 240605110107`) dan telah dikonfirmasi oleh pengguna untuk dipublikasikan pada repository Public.
