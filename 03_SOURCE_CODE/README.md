# PDAM Water Distribution Simulator (Source Code)

Web simulator interaktif untuk penelitian **Sistem Pembagian Air Bersih PDAM Saat Musim Kemarau Panjang Berbasis Round Robin & Worst-Fit** (Kelompok 10, Teknik Informatika, UIN Maulana Malik Ibrahim Malang).

## Menjalankan Secara Lokal

```bash
npm install
npm run dev -- --port 5173 --host
```

## Pemeriksaan Kualitas & Verifikasi Otomatis

```bash
npm run lint        # oxlint (0 error, 10 warning non-blocking)
npm run build       # tsc -b && vite build
npm run test:audit  # Vite SSR verification atas simulation.ts & simStore.ts (Tabel 3-11, konservasi, unit log, & currentDay=3)
```

## Berkas Inti

- `src/algorithms/simulation.ts`: implementasi `selectBlock` (`worst_fit`, `first_fit`, `best_fit`), `distributeSupply`, `getRotatedQueue`, `simulateDay`, dan `compareAllStrategies`.
- `src/store/simStore.ts`: state Zustand + `localStorage`, dataset default paper, dan transisi `currentDay: day + 1`.
- `scripts/verify_audit.mjs`: skrip uji otomatis yang mencocokkan modul TypeScript aktual dengan Tabel 3–11 pada naskah.
- `test-algo.mjs`: skrip uji prototipe awal (28 Oktober 2026) berbasis fungsi bantu JS lokal (baris impor `.ts` di baris 2 membuat Node polos memerlukan penghapusan baris impor tersebut jika dijalankan langsung).
