# EduBiaya — Simulasi Biaya Pendidikan

Website statis untuk memperkirakan total biaya pendidikan sekolah maupun kuliah, lengkap dengan proyeksi kenaikan biaya per tahun. Dibuat untuk tugas mata kuliah **Pemrograman Web Dasar**.

## Fitur

- Simulasi biaya untuk jenjang **Sekolah** (SPP) dan **Kuliah** (UKT)
- Input nama, biaya pendaftaran, SPP/UKT, biaya semester lainnya (format ribuan otomatis), durasi 1–8 tahun, dan kenaikan biaya 0–100% per tahun
- Validasi input dengan pesan error per field dan ringkasan error
- Ringkasan hasil: total biaya pendidikan, total biaya semester, total kenaikan, dan rata-rata per semester
- Rincian biaya per tahun dan grafik batang tanpa library; di mobile rincian berubah menjadi kartu per tahun dengan statistik 2 kolom
- Target sentuh mobile ≥ 44px (navbar, bottom tab bar, tombol, tautan footer)
- Cetak hasil (`window.print`) dengan tampilan khusus cetak
- Riwayat simulasi di `localStorage` (maksimal 10 entri, bisa dimuat ulang ke form, dihapus satu per satu, atau dibersihkan semua)
- Desktop: navbar mengambang yang saat halaman digulir mengecil menjadi kapsul dua tombol (logo untuk membuka navigasi + dial tema)
- Mobile: header atas ramping hanya logo + dial tema yang ikut tergulir, dan **bottom dock melayang** dengan bubble ikon terangkat—tab aktif naik, tab **Simulasi di tengah** selalu memakai bubble amber sebagai fitur utama
- Toggle tema **Siang / Malam** berupa dial putar di navbar (kanan, sebelum CTA di desktop), tetap tersedia di kapsul compact; mengikuti preferensi sistem, tersimpan di `localStorage`, dan pergantian tema dianimasikan dengan reveal lingkaran dari tombol tema (fallback crossfade)
- Skeleton shimmer saat halaman dimuat dan saat menghitung simulasi (menyesuaikan tema terang/gelap), lalu hasil fade-in; berpindah tab lewat bottom dock di mobile menampilkan skeleton konten saja sementara header dan dock tetap terlihat
- `prefers-reduced-motion` menonaktifkan skeleton dan animasi
- Font self-host (Bricolage Grotesque & Plus Jakarta Sans), tanpa CDN

## Halaman

| File | Isi |
|---|---|
| `index.html` | Beranda |
| `simulasi.html` | Form, hasil, dan riwayat simulasi |
| `panduan.html` | Langkah penggunaan, istilah, rumus, dan contoh |
| `faq.html` | Pertanyaan umum (accordion) |
| `tentang.html` | Tentang website, disclaimer, dan info tugas |

## Struktur

```text
.
├── index.html
├── simulasi.html
├── panduan.html
├── faq.html
├── tentang.html
├── css/style.css
├── js/theme.js
├── js/main.js
├── js/simulasi.js
├── assets/fonts/
└── README.md
```

## Cara menjalankan

Tidak perlu server atau proses build. Buka langsung `index.html` di browser (bisa offline).

## Rumus perhitungan

- `biaya dasar = SPP/UKT + biaya semester lainnya`
- `biaya semester tahun ke-t = round(biaya dasar × (1 + kenaikan)^(t - 1))`
- `subtotal tahun = 2 × biaya semester tahun tersebut`
- `total biaya pendidikan = biaya pendaftaran + jumlah semua subtotal tahun`

Kenaikan mulai diterapkan pada tahun ke-2. Pembulatan dilakukan per semester agar tabel rincian konsisten dengan total.

Contoh: pendaftaran Rp5.000.000, SPP Rp4.000.000, biaya semester lainnya Rp1.000.000, durasi 4 tahun, kenaikan 10% → total **Rp51.410.000**.

## Teknologi

HTML5, CSS3, dan JavaScript vanilla (ES6+). Tanpa framework, library, CDN, backend, maupun build tool.

## Catatan

Seluruh hasil simulasi adalah estimasi untuk perencanaan, bukan tagihan resmi dari institusi pendidikan. Data riwayat hanya tersimpan di browser perangkat pengguna.
