# GA Operations — Dashboard General Affairs

Dashboard web untuk Divisi General Affairs Mayapada Hospital Kuningan yang memusatkan pemantauan pekerjaan General Affairs dan facility management (FMSGA) dalam satu tampilan, sehingga status pekerjaan dapat dilihat tanpa membuka banyak laporan terpisah.

## Fitur utama

- Dashboard operasional General Affairs dengan bagian ringkasan, aset, inspeksi, pelaporan, operasional keamanan (*security ops*), dan SLA.
- Portal FMSGA sebagai pintu masuk modul-modul terkait.
- Modul checklist operasional: checklist divisi dan operasional, checklist armada/kendaraan dan kebersihan kendaraan, logistik kebersihan, serta riwayat *facility tour*.
- Barcode/QR code untuk checklist, tanda tangan digital, dan sinkronisasi Google Sheets.
- Login pengguna untuk membatasi akses dashboard.
- Ekspor laporan ke PDF dan Excel.

## Teknologi

- React 19 + TypeScript, dibangun dengan Vite
- Tailwind CSS 4 untuk antarmuka, Lucide untuk ikon, Motion untuk animasi
- Express sebagai server pendamping
- Firebase untuk layanan backend
- Recharts untuk grafik, jsPDF untuk ekspor PDF, SheetJS (xlsx) untuk ekspor Excel

## Menjalankan secara lokal

Prasyarat: [Bun](https://bun.sh) (repo ini memakai `bun.lock`).

```bash
bun install
bun run dev
```

Perintah lain yang tersedia di `package.json`:

```bash
bun run build    # build produksi dengan Vite
bun run start    # menjalankan server mode produksi
bun run lint     # pemeriksaan TypeScript (tsc --noEmit)
```

Salin `.env.example` menjadi `.env` dan isi nilainya sesuai konfigurasi lokal Anda sebelum menjalankan aplikasi. Jangan pernah meng-commit file `.env` yang berisi kredensial.

## Catatan

- Gunakan data contoh/dummy untuk demo, screenshot, dan pengujian.
- Jangan commit data operasional, data pribadi, atau kredensial apa pun ke repo ini.

## Status

Aplikasi internal dalam pengembangan aktif.
