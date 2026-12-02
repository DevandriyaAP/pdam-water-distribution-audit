# PDAM Water Distribution Simulator — Panduan Menjalankan Source Code

Implementasi antarmuka web interaktif untuk pemodelan pembagian air bersih PDAM saat musim kemarau panjang menggunakan **Round Robin** dan strategi alokasi blok (**Worst-Fit**, **First-Fit**, **Best-Fit**).

## Prasyarat
- Node.js (teruji pada `v24.16.0`) dan npm

## Instalasi & Menjalankan Lokal
```bash
npm install
npm run dev -- --port 5173 --host
```
Buka **`http://localhost:5173/`** di peramban.

## Perintah Pemeriksaan
- Lint (`oxlint`): `npm run lint`
- Typecheck & Build produksi: `npm run build`
- Preview hasil build: `npm run preview`

## Berkas Inti Algoritma & State
- `src/algorithms/simulation.ts`: `selectBlock` (`worst_fit`, `first_fit`, `best_fit` dengan tie-breaker urutan nama blok A → B → C), `distributeSupply`, `getRotatedQueue`, `simulateDay` (mode dasar maupun mode multi-putaran *quantum*), `compareAllStrategies` (benchmark 9 skenario), dan `fmtL`.
- `src/store/simStore.ts`: Zustand store dengan persistensi `localStorage` (`pdam-sim-storage`), data default paper (`DEFAULT_BLOCKS`, `DEFAULT_REGIONS`, `DEFAULT_DAILY_CONFIGS`), serta preset skenario paper.
- `src/types/index.ts` & `src/utils/helpers.ts`: Definisi tipe data dan formatter UI (`fmtLiter`).
- `src/pages/*`: Halaman `DashboardPage`, `WilayahPage`, `BlokPage`, `SimulasiPage`, `RiwayatPage`, `AnalisisPage`, dan `PengaturanPage`.
