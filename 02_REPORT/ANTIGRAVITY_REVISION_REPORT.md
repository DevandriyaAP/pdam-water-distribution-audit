# ANTIGRAVITY REVISION REPORT

**Judul Paper:** Sistem Pembagian Air Bersih PDAM Saat Musim Kemarau Panjang Berbasis Round Robin & Worst-Fit  
**Tanggal Audit & Revisi:** 2 Desember 2026  
**Status Localhost Simulator:** Aktif pada `http://localhost:5173/` (HTTP `200`, Vite dev daemon berjalan)

---

## 1. Berkas Cadangan & Keluaran (Tanpa Menimpa Naskah Asli)

| Berkas / Direktori | Lokasi | Ukuran / Keterangan | SHA-256 | Status |
| :--- | :--- | :--- | :--- | :--- |
| Baseline masukan (tidak diubah) | `D:\pdam\Kelompok 10_Sistem Pembagian Air Bersih PDAM_Revisi.docx` | `1.604.323` byte | `846d019b0bd34beacae7a01a24218e7ed7e3f97222d79d335178caa77f2ac6a2` | Asli dipertahankan utuh |
| Naskah pra-revisi awal (tidak diubah) | `D:\pdam\Kelompok 10_Sistem Pembagian Air Bersih PDAM.docx` | `1.399.510` byte | `8ceb182b13bfff0aac1a442f53c83402f59ff49567b30179a4f65d38b105f303` | Asli dipertahankan utuh |
| Salinan cadangan pra-edit ronde 2 | `C:\Users\depan\.gemini\antigravity\brain\a0e84b38-9e75-4b2b-8ecc-a614f611b655\scratch\backups\round2_pre_edit\` | Mencakup salinan `.docx`, folder `src/`, dan folder `screenshots/` | — | Tersimpan |
| **Naskah revisi hasil audit (baru)** | `D:\pdam\Kelompok 10_Sistem Pembagian Air Bersih PDAM_Revisi_Audit.docx` | `3.083.832` byte (37 halaman PDF) | `1d3b689393d3043c1171e771d07a6abe5eb69c4429223174a28af64deb63ae4c` | **Berkas final siap audit** |

---

## 2. Ringkasan Pemenuhan 7 Revisi Wajib (Bagian B)

1. **B.1 — Bab B.1 Data dan Skenario Penelitian:**
   - **Temuan awal:** Paragraf pada Subbab B.1 sebelumnya menyatakan bahwa "Data pendukung diperoleh dari sumber resmi yang relevan, seperti Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)..., Badan Pusat Statistik (BPS)..., serta laporan pelayanan PDAM", padahal data empiris dan sitasi dataset tersebut tidak tersedia di naskah.
   - **Tindakan:** Paragraf Subbab B.1 ditulis ulang secara tegas bahwa penelitian menggunakan **data simulasi / ilustratif** yang terkontrol, bukan dataset resmi BMKG, BPS, maupun laporan operasional aktual PDAM. Dijelaskan eksplisit bahwa kebutuhan air wilayah merupakan *asumsi skenario pengujian*, kapasitas blok adalah *parameter simulasi*, persediaan awal adalah *data ilustratif stok awal*, pasokan tambahan hari kedua adalah *asumsi pengujian pengisian ulang*, dan hasil simulasi bukan gambaran statistik operasional PDAM di lapangan. Tidak ada data fiktif maupun referensi baru yang ditambahkan.
2. **B.2 — Tabel 13 (Estimasi Sumber Daya dan Anggaran Proyek):**
   - **Tindakan:** Tabel diperluas dari 5 kolom menjadi 7 kolom dengan menambahkan **`Realisasi Biaya`** dan **`Selisih`**. Nilai **`Estimasi Biaya`** tetap dipertahankan (`Rp400.000` internet, `Rp100.000` listrik, `Rp50.000` cetak/penjilidan, `Rp55.000` kontingensi, Total `Rp605.000`).
   - **Integritas data:** Karena pengguna belum memberikan bukti pengeluaran aktual, komponen tunai (baris 4–7) dan baris `Total` diisi **`Belum dikonfirmasi`** pada kolom `Realisasi Biaya` dan `Selisih`; komponen non-tunai (SDM, laptop pribadi, perangkat lunak terbuka; baris 1–3) dicatat **`Rp0 (non-tunai)`** dan `Rp0`. Paragraf penjelasan di bawah Tabel 13 mencantumkan rumus **`Selisih = Realisasi Biaya - Estimasi Biaya`** (`+` = melebihi anggaran / *over budget*, `-` = hemat anggaran / *under budget*), menegaskan klarifikasi antara biaya langsung `Rp550.000` dan total anggaran `Rp605.000`, serta menegaskan bahwa dana kontingensi `Rp55.000` tidak dicatat sebagai biaya terpakai tanpa bukti.
3. **B.3 — Letak Keterangan Tabel 14:**
   - **Tindakan:** Subbab `E.3 Matriks Manajemen Risiko` diatur mulai pada awal halaman baru (`page_break_before`), seluruh baris `Tabel 14` dijaga tetap menyatu (`keep_all_rows_together` + `cantSplit` + font `8.0 pt`), dan baris terakhir (Risiko No. 6) diberi `keep_with_next`. Hasil ekspor PDF (halaman 35) memverifikasi judul subbab, paragraf pengantar, keenam baris `Tabel 14`, dan keterangan **`Tabel 14. Matriks Manajemen Risiko Proyek dan Model Distribusi`** berada utuh pada satu halaman tepat sebelum **`F. Kesimpulan`** (halaman 36).
4. **B.4 — Deskripsi Gambar 3 & Sinkronisasi Blok Persediaan:**
   - **Temuan awal:** Teks deskripsi Gambar 3 mencampuradukkan persediaan awal Blok A (`2.000 L`) dengan kapasitas maksimum Blok B (`4.000 L`) dan Blok C (`6.000 L`), sedangkan gambar lama `03_blok_persediaan.png` menampilkan stok sisa pasca-Hari 2 (`1.000 L / 1.000 L / 0 L`, `15%`).
   - **Tindakan:** Tangkapan layar `03_blok_persediaan.png` diambil ulang pada **kondisi awal (sebelum Hari 1)** sehingga menampilkan Blok A `2.000 L / 3.000 L (67%)`, Blok B `4.000 L / 4.000 L (100%)`, Blok C `6.000 L / 6.000 L (100%)`, Total Persediaan `12.000 L`, Total Kapasitas `13.000 L (92%)`. Teks penjelasan di bawah Gambar 3 disinkronkan persis dengan Tabel 1 dan gambar baru.
5. **B.5 — Bug Satuan Ganda `"3.000 liter liter"` pada Log Simulator:**
   - **Akar masalah:** Kode sumber aktif (`src/algorithms/simulation.ts` baris 508–510 `fmtL`) sudah mengembalikan format tunggal (`n.toLocaleString('id-ID') + ' liter'`) dan `selectedBlock.name` (`'Blok A'` dst.) tanpa kata ganda, tetapi gambar **`05_simulasi_hari1_hasil.png`** (Gambar 5) dan **`06_simulasi_hari2_hasil.png`** (Gambar 6) yang tertanam pada DOCX baseline masih merupakan gambar lama tanggal `11/12/2026` sebelum perbaikan log tersebut dilakukan.
   - **Tindakan:** Seluruh tangkapan layar (`Gambar 1` hingga `Gambar 11`) diambil ulang dari aplikasi localhost berjalan setelah verifikasi nol kemunculan `"liter liter"` dan `"Blok Blok"` baik pada keluaran fungsi TypeScript maupun pada DOM halaman web, tanpa mengubah angka matematis distribusi.
6. **B.6 — Abstrak & Kata Kunci:**
   - **Tindakan:** Ditambahkan halaman **Abstrak** (halaman 2 PDF, setelah sampul dan sebelum `A. Pendahuluan`) tanpa nomor bab agar penomoran `A`–`F` tetap utuh. Panjang teks isi terverifikasi otomatis **`178 kata`** (memenuhi syarat `150–200 kata`) disertai **`5 kata kunci`** (`distribusi air bersih; Round Robin; Worst-Fit; starvation; simulasi komputasi`), mencakup latar belakang, tujuan, metode, angka akurat model dasar (`15.000 L`, starvation Wilayah 4, tunggakan `4.000 L`, sisa `2.000 L`) vs model revisi (`17.000 L`, tunggakan `2.000 L`, sisa `0 L`, Wilayah 4 terlayani), penegasan data ilustratif, dan penegasan belum diimplementasikan di jaringan PDAM nyata.
7. **B.7 — Risiko Kehilangan Berkas (Tabel 14, No. 6):**
   - **Pemeriksaan aktual:** Direktori `C:\Users\depan\.gemini\antigravity\scratch\pdam-simulator` maupun `D:\pdam` **tidak memiliki folder `.git`**, dan perintah `git` **tidak terpasang** pada sistem.
   - **Tindakan:** Kolom `Strategi Mitigasi` diperbarui untuk mencakup kontrol versi Git, repositori remote GitHub dengan commit berkala per revisi, dan salinan cadangan lokal. Kolom `Status` diisi secara jujur sebagai **`Sebagian termitigasi (salinan cadangan lokal dokumen, aset gambar, dan kode simulator sudah tersedia; inisialisasi repositori Git dan remote GitHub belum aktif karena Git belum terpasang pada lingkungan kerja)`**.

---

## 3. Audit & Perbaikan Kode Web Simulator (`pdam-simulator`)

Selama pengujian live di `http://localhost:5173/`, ditemukan dua cacat visual/konsistensi pada antarmuka yang ikut diperbaiki secara minimal:

1. **Perbaikan Token CSS Tailwind v4 (`src/index.css` baris 2):**
   - *Akar masalah:* Proyek memakai `@tailwindcss/vite` v4.3.3 (`@import "tailwindcss";`) sementara palet `primary-*`, `water-*`, dan animasi kustom didefinisikan di `tailwind.config.js` format v3. Akibatnya tombol `bg-primary-600`, lencana antrean `1..4`, lencana `H1/H2`, tombol `Simpan Pengaturan`, dan banner gradien Dashboard tampil transparan/putih-di-atas-putih pada tangkapan layar lama.
   - *Perbaikan:* Menambahkan `@config "../tailwind.config.js";` di `src/index.css`. Verifikasi CSS terkomputasi di Chrome headless membuktikan tombol `+ Tambah Wilayah` kembali berwarna `rgb(37, 99, 235)`.
2. **Konsistensi Label & Angka Tunggakan Akhir di Halaman Riwayat (`src/pages/RiwayatPage.tsx` baris 59):**
   - *Akar masalah:* Kartu ringkasan sebelumnya menjumlahkan `h.totalBacklog` lintas hari (`3.000 + 4.000 = 7.000 L`), padahal tunggakan Hari 1 sudah dibawa masuk menjadi beban Hari 2 (penghitungan ganda). Selain itu array `sorted` tersortir menurun (`H2` di indeks `0`), bukan menaik.
   - *Perbaikan:* Diubah menjadi **`Tunggakan Akhir`** yang menampilkan `sorted[0]?.totalBacklog ?? 0` (`4.000 L` pada Model Dasar, `2.000 L` pada Mode Quantum + Rotasi), konsisten dengan `AnalisisPage.tsx` dan Tabel 6/9/10/11 pada paper.

### Ringkasan Hasil Pengujian Terakhir (Setelah Edit Terakhir)

| Pengujian | Cakupan & Hasil | Keluaran Teramati |
| :--- | :--- | :--- |
| `npm run lint` (`oxlint`) | 25 berkas TypeScript/JS | **0 error**, 13 warning pra-existing (`no-unused-vars`) |
| `npm run build` (`tsc -b && vite build`) | Typecheck + bundle produksi | **Lulus (exit code 0)** dalam `1.49s` |
| Verifikasi langsung TypeScript (`verify_and_capture.mjs` via Vite SSR) | `simulateDay` & `compareAllStrategies` pada `src/algorithms/simulation.ts` | **Lulus seluruh asersi:** Model Dasar H1 (`10.000` salur, `3.000` tunggakan, stok `2.000/0/0`), H2 (`5.000` salur, `4.000` tunggakan, tie-breaker `Blok A`, stok `1.000/1.000/0`); Quantum `2.000` + Rotasi H1 (`12.000` salur, `8` putaran, stok `0/0/0`) & H2 (`5.000` salur, `5` putaran, W4 `1.000 L`, total `17.000 L`); **9/9 baris Tabel 11 identik**; 0 `"liter liter"` dan 0 `"Blok Blok"` dalam log |
| Uji E2E Browser Live (`http://localhost:5173/`, Puppeteer) | Klik preset, jalankan Hari 1 & Hari 2 Base dan Quantum+Rotasi, navigasi seluruh 7 menu | **Lulus dengan 0 console error & 0 page error**; seluruh 11 PNG (`01`–`09`, `11`, `12`) diperbarui & diperiksa secara visual |

---

## 4. Audit Konsistensi Akademik & *Plot Hole* Menyeluruh (Bagian E)

| No | Aspek yang Diperiksa | Keparahan | Lokasi Naskah / Aplikasi | Temuan & Analisis | Status Pasca-Revisi |
| :---: | :--- | :---: | :--- | :--- | :--- |
| 1 | Klaim data empiris tanpa bukti (BMKG, BPS, PDAM) | Kritis | Bab B.1 (`Data dan Skenario Penelitian`) | Klaim penggunaan sumber resmi BMKG/BPS/PDAM tidak disertai data atau sitasi | **Diperbaiki:** Dinyatakan tegas sebagai data ilustratif & asumsi simulasi |
| 2 | Ketidaksesuaian kapasitas vs stok awal Blok A–C pada deskripsi Gambar 3 | Tinggi | Bab D (`Blok Persediaan Air`) & `Gambar 3` | Teks menyebut `Blok A (2.000 L)`, `Blok B (4.000 L)`, `Blok C (6.000 L)` (mencampur stok & kapasitas); gambar lama menampilkan kondisi pasca-Hari 2 | **Diperbaiki:** Gambar 3 diambil pada kondisi awal (`2.000/3.000`, `4.000/4.000`, `6.000/6.000`, total `12.000/13.000 L`), teks disesuaikan 100% |
| 3 | Bug teks `"liter liter"` & `"Blok Blok"` di gambar log | Tinggi | `Gambar 5` & `Gambar 6` | Tangkapan layar lama (`11/12/2026`) masih membawa bug satuan ganda sebelum perbaikan `simulation.ts` | **Diperbaiki:** Gambar 5 & 6 diambil ulang dari live localhost pasca-perbaikan log |
| 4 | Ketiadaan Abstrak dan Kata Kunci | Sedang | Awal Naskah (setelah Sampul) | Naskah langsung masuk ke `A. Pendahuluan` tanpa Abstrak | **Diperbaiki:** Abstrak `178 kata` + 5 kata kunci ditambahkan di halaman 2 tanpa mengganggu penomoran `A–F` |
| 5 | Tabel 13 tanpa kolom realisasi dan perbedaan istilah biaya langsung vs total anggaran | Sedang | Bab E.2 (`Tabel 13` & teks bawahnya) | Tidak ada kolom realisasi/selisih; teks menyebut `Rp605.000` sebagai "anggaran operasional langsung" padahal biaya langsung `Rp550.000` + kontingensi `Rp55.000` | **Diperbaiki:** Kolom `Realisasi Biaya` & `Selisih` ditambahkan (`Belum dikonfirmasi`), rumus dijelaskan, `Rp550.000` vs `Rp605.000` diluruskan |
| 6 | Status mitigasi Risiko No. 6 (Git/GitHub belum aktif) | Sedang | Bab E.3 (`Tabel 14` baris 6) | Sebelumnya hanya menyebut cadangan berlapis tanpa Git/GitHub, sedangkan di komputer saat ini Git belum terpasang | **Diperbaiki:** Mitigasi mencakup Git/GitHub + cadangan lokal, status ditulis jujur **`Sebagian termitigasi`** |
| 7 | Elemen visual & tabel terpotong pada tangkapan layar aplikasi | Sedang | `Gambar 1–11` & CSS Tailwind v4 | Button `bg-primary-600` & badge tak terlihat akibat `@config` Tailwind v4 belum dimuat; grafik Recharts belum selesai animasi pada tangkapan layar; baris ke-9 Best-Fit terpotong di `Gambar 11` | **Diperbaiki:** `@config` ditambahkan di `src/index.css`; `Gambar 1–11` ditangkap ulang utuh (baris ke-9 Best-Fit tampil lengkap) |
| 8 | Perbedaan metrik persentase antara Halaman Riwayat (`68%`) vs Analisis (`79%`) & Total Tunggakan Riwayat (`7.000 L`) | Sedang | `RiwayatPage.tsx`, `Gambar 1`, `Gambar 7`, `Gambar 8` | `Riwayat` menghitung rasio terhadap beban harian kotor `15/22 = 68%` dan sebelumnya menampilkan total tunggakan akumulatif `7.000 L`; `Analisis` menghitung kebutuhan unik `15/19 = 79%` dan tunggakan akhir `4.000 L`; `Dashboard` `Total Kebutuhan` `17.000 L` berasal dari templat Hari 1 (`13.000 L`) + tunggakan (`4.000 L`) | **Diperbaiki & Diklarifikasi:** `RiwayatPage` L59 diperbaiki ke `Tunggakan Akhir: 4.000 L`; definisi metrik di `Gambar 1`, `Gambar 7`, dan `Gambar 8` dijelaskan eksplisit di Bab D |
| 9 | Konsistensi 1-ke-1 Sitasi Teks & Daftar Pustaka | Rendah | Seluruh teks vs `Daftar Pustaka` | `Silberschatz et al. (2018)`, `Vieira et al. (2020)`, `WHO (2023)`, `Xavier et al. (2019)` seluruhnya tersitasi di naskah dan tercantum lengkap | **Terverifikasi konsisten (4/4 cocok)** |
| 10 | Pengujian 7–14 hari & variasi parameter belum tercantum sebagai agenda lanjutan | Rendah | `F. Kesimpulan` | Keterbatasan jangka waktu simulasi 2 hari belum dilengkapi arah eksperimen 7–14 hari & variasi blok/kapasitas/pasokan | **Diperbaiki:** Paragraf `Saran Pengembangan Lanjutan` ditambahkan pada akhir `F. Kesimpulan` sebagai rekomendasi masa depan |
| 11 | Tanggal audit tahap akhir pada Jadwal Proyek (`Tabel 12`) | Rendah | `Tabel 12` baris 7 & pengantar E.1 | Baris 7 berhenti pada `1 Desember 2026`, sementara audit konsistensi berjalan hingga `2 Desember 2026` | **Diperbaiki:** Diperbarui menjadi `1-2 Desember 2026` pada Minggu ke-8 |

---

## 5. Kesiapan Audit Independen (Ringkasan Verifikasi untuk Claude)

### Sudah Terverifikasi Fakta & Bukti Langsung
- Seluruh perhitungan matematis Model Dasar, Quantum 2.000 L + Rotasi Antrean, dan seluruh 9 baris Tabel 11 identik antara narasi/tabel DOCX, `src/algorithms/simulation.ts`, dan tampilan live `http://localhost:5173/`.
- Bug `"3.000 liter liter"` dan `"Blok Blok"` tidak ditemukan pada kode simulator aktif maupun pada tangkapan layar `Gambar 5` dan `Gambar 6` terbaru.
- Gambar 3 (`2.000/3.000 L`, `4.000/4.000 L`, `6.000/6.000 L`, total `12.000/13.000 L`) dan Gambar 11 (9 baris lengkap hingga `Best-Fit`) selaras 100% dengan Tabel 1 dan Tabel 11.
- Abstrak berbahasa Indonesia tepat `178 kata` + `5 kata kunci`, berada di halaman 2 antara sampul dan `A. Pendahuluan`.
- Subbab B.1 menegaskan sifat data ilustratif dan membuang klaim dataset BMKG/BPS/PDAM.
- Tabel 14 + keterangannya terverifikasi pada halaman 35 berada tepat di atas `F. Kesimpulan` tanpa pemisahan baris atau halaman yatim.
- Status Git/GitHub pada Risiko No. 6 dinyatakan jujur sebagai `Sebagian termitigasi` karena Git belum terpasang dan belum ada `.git` maupun remote GitHub aktif.

### Masih Menunggu Konfirmasi Pengguna (Belum Dikunci sebagai Angka Final)
- Nilai **Realisasi Biaya** dan **Selisih** pada **Tabel 13** untuk komponen tunai (Koneksi internet, Daya listrik kerja, Pencetakan & penjilidan), status penggunaan **Dana cadangan (kontingensi) Rp55.000**, serta konfirmasi akhir **Total Realisasi Biaya**.
