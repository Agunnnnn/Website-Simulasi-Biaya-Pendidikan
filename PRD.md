# PRD — Website Simulasi Biaya Pendidikan

**Versi:** 1.0
**Tanggal:** 22 Desember 2026
**Mata Kuliah:** Pemrograman Web Dasar
**Dosen:** Selli Mariko, S.Si., M.Pd.
**Sumber kebutuhan:** `TUGAS PROJECT MAHASISWA.pdf` — tema 3

---

## 1. Ringkasan Produk

Website edukasi untuk menghitung estimasi biaya pendidikan siswa (jenjang sekolah) maupun mahasiswa (jenjang kuliah), termasuk proyeksi kenaikan biaya per tahun selama masa studi.

Website sepenuhnya statis: **hanya HTML5, CSS3, dan JavaScript vanilla**, dengan CSS dan JS di file terpisah (external). Tidak ada backend, framework, library, CDN, maupun proses build. Dapat dibuka langsung di browser (mis. `file://` atau static hosting).

**Tujuan:**
1. Memenuhi seluruh ketentuan tugas Pemrograman Web Dasar (lihat bagian 10).
2. Membantu pengguna merencanakan biaya pendidikan secara realistis dengan simulasi kenaikan biaya.

**Target pengguna:** calon siswa/mahasiswa dan orang tua/wali yang ingin memperkirakan total biaya pendidikan.

---

## 2. Ruang Lingkup

### Termasuk (In Scope)
- 5 halaman HTML terpisah dengan navigasi konsisten: Beranda, Simulasi, Panduan, FAQ, Tentang.
- Form simulasi biaya pendidikan (sekolah & kuliah).
- Perhitungan total biaya pendidikan dan simulasi kenaikan biaya per tahun (multi-tahun).
- Validasi input dengan JavaScript.
- Hasil otomatis: ringkasan angka, rincian per tahun, grafik batang visual.
- Cetak (print) hasil simulasi.
- Riwayat simulasi di `localStorage`.
- Desain responsif (mobile, tablet, desktop), tema terang/gelap, dan aksesibilitas dasar.

### Tidak Termasuk (Out of Scope)
- Login, akun, database, backend, API.
- Framework/library/CSS eksternal (Bootstrap, Tailwind, Chart.js, jQuery, dll.).
- Pembayaran nyata atau integrasi data resmi institusi.
- Multi-bahasa, PWA.
- Export PDF/Excel (cukup cetak via browser).

---

## 3. Teknologi & Struktur File

| Aspek | Ketentuan |
|---|---|
| Struktur | HTML5 semantik |
| Styling | CSS3 external, CSS custom properties, Flexbox/Grid, media query |
| Interaksi | JavaScript vanilla external (ES6+, tanpa modul eksternal) |
| Data | `localStorage` browser saja |
| Dependensi | Tidak ada (tanpa CDN, tanpa library, tanpa build tool) |
| Font | Self-host `.woff2` di `assets/fonts/` via `@font-face` (lisensi OFL) — tetap offline |
| Bahasa | Bahasa Indonesia, format mata uang Rupiah (`Intl.NumberFormat('id-ID')`) |

```
JOKI-02/
├── index.html          # Beranda
├── simulasi.html       # Form & hasil simulasi
├── panduan.html        # Cara pakai + rumus + istilah
├── faq.html            # Pertanyaan umum (accordion)
├── tentang.html        # Tentang website & disclaimer
├── css/
│   └── style.css       # Seluruh styling + aturan @media print
├── js/
│   ├── theme.js        # Terapkan tema tersimpan/preferensi sistem sebelum render
│   ├── main.js         # Navbar compact + bottom tab bar mobile + toggle tema + skeleton halaman + accordion FAQ
│   └── simulasi.js     # Validasi, perhitungan, grafik, riwayat, cetak
└── assets/
    └── fonts/
        ├── bricolage-grotesque-latin.woff2   # Heading (400–800)
        └── plus-jakarta-sans-latin.woff2     # Body/UI (400–800)
```

Semua halaman berbagi header mengambang (brand + navigasi 5 halaman + dial tema + CTA), footer, dan pengelolaan tema yang sama. Halaman aktif ditandai (`aria-current="page"`). Brand sementara: **EduBiaya** dengan tagline "Simulasi biaya pendidikan". `preview/desain.html` hanya referensi desain dan tidak disertakan dalam folder final.

---

## 4. Halaman & Konten

### 4.1 Beranda (`index.html`)
- Hero: judul, deskripsi singkat manfaat, tombol CTA "Mulai Simulasi" → `simulasi.html`.
- Ringkasan fitur (simulasi sekolah & kuliah, kenaikan biaya per tahun, rincian & grafik, riwayat & cetak).
- 3 langkah penggunaan singkat.
- Disclaimer singkat bahwa hasil adalah estimasi.

### 4.2 Simulasi (`simulasi.html`)
- **Form input** (lihat bagian 5).
- **Hasil simulasi** (tersembunyi sebelum perhitungan, tampil setelah tombol **Hitung** ditekan):
  - Ringkasan: total biaya pendidikan, total biaya semester setelah kenaikan, total kenaikan (nominal & persen), rata-rata biaya per semester.
  - Tabel rincian per tahun: Tahun ke-, Biaya per semester, Subtotal tahun, Kenaikan tahunan (selisih terhadap tahun sebelumnya). Di layar ≤ 680px tabel diganti kartu per tahun (label, subtotal, biaya per semester, kenaikan) agar tidak perlu scroll horizontal.
  - Grafik batang per tahun (CSS/JS, tanpa library).
  - Tombol **Cetak Hasil** (`window.print()`) — hanya area hasil yang tercetak.
- **Riwayat Simulasi**: daftar hasil tersimpan (maks. 10 terakhir), tombol hapus per item dan "Bersihkan Semua".

### 4.3 Panduan (`panduan.html`)
- Langkah-langkah menggunakan simulasi.
- Penjelasan istilah: biaya pendaftaran, SPP/UKT, biaya semester, durasi studi, kenaikan biaya per tahun.
- Rumus perhitungan yang dipakai (bagian 6).
- Contoh studi kasus singkat.

### 4.4 FAQ (`faq.html`)
- Accordion (buka/tutup dengan klik & keyboard): pertanyaan seputar akurasi estimasi, perbedaan SPP vs UKT, cara kerja kenaikan, penyimpanan riwayat, cara cetak.

### 4.5 Tentang (`tentang.html`)
- Tujuan dan manfaat website.
- Fitur utama.
- Disclaimer: hasil simulasi bersifat estimasi dan bukan tagihan resmi.
- Info tugas: Pemrograman Web Dasar — Selli Mariko, S.Si., M.Pd.

---

## 5. Form Input & Aturan Validasi

Semua field wajib diisi (kecuali disebutkan). Pesan error tampil di bawah field terkait dan ringkasan error muncul bila ada input tidak valid. Perhitungan tidak dijalankan jika ada error.

| Field | Tipe Kontrol | Aturan Validasi | Contoh Pesan Error |
|---|---|---|---|
| Nama pengguna | `text` | Wajib, 2–50 karakter setelah trim | "Nama minimal 2 karakter." |
| Jenjang pendidikan | `radio` (Sekolah / Kuliah) | Wajib dipilih; default Sekolah. Label field SPP/UKT berubah: "SPP per semester" (Sekolah) / "UKT per semester" (Kuliah) | — |
| Biaya pendaftaran (Rp) | `text` + `inputmode="numeric"` | Wajib, angka bulat ≥ 0, ≤ 1.000.000.000; tampil terformat ribuan (`5.000.000`) | "Biaya pendaftaran harus berupa angka 0–1.000.000.000." |
| SPP/UKT per semester (Rp) | `text` + `inputmode="numeric"` | Wajib, angka > 0, ≤ 1.000.000.000; tampil terformat ribuan | "SPP/UKT harus lebih dari 0." |
| Biaya semester lainnya (Rp) | `text` + `inputmode="numeric"` | Wajib, angka bulat ≥ 0, ≤ 1.000.000.000 (mis. buku, praktikum, seragam); tampil terformat ribuan | "Biaya semester tidak boleh negatif." |
| Durasi studi | `number` | Wajib, bilangan bulat 1–8 tahun (otomatis 2 semester/tahun) | "Durasi studi 1–8 tahun." |
| Kenaikan biaya per tahun (%) | `number` | Wajib, angka 0–100, boleh desimal (mis. 7,5) | "Kenaikan biaya harus 0–100%." |

Catatan input:
- Tiga field nominal Rupiah memakai input teks `inputmode="numeric"`; karakter selain angka dibuang dan angka diformat ribuan otomatis dengan pemisah `.` (contoh `5.000.000`) sambil menjaga posisi kursor. Nilai mentah numerik tetap disimpan di riwayat/perpustakaan.
- Pemisah ribuan diterima saat validasi (pola `-?\d+(\.\d{3})*`), lalu diubah ke angka sebelum validasi rentang dan perhitungan; nilai negatif tetap ditolak oleh aturan rentang.
- Nilai yang dihitung harus angka valid (`Number.isFinite`), bukan `NaN`/kosong.
- Error field hilang otomatis saat pengguna memperbaiki input (pada event `input`).

---

## 6. Logika Perhitungan

Variabel:
- `P` = biaya pendaftaran
- `S` = SPP/UKT per semester
- `B` = biaya semester lainnya per semester
- `D` = durasi studi (tahun), jumlah semester `N = D × 2`
- `k` = kenaikan biaya per tahun (desimal; `10%` → `0.10`)

Aturan:
1. Biaya semester dasar per semester: `dasar = S + B`.
2. Tahun pertama (t = 1) memakai biaya dasar. Kenaikan diterapkan mulai tahun ke-2.
3. Biaya per semester tahun ke-`t`: `round(dasar × (1 + k)^(t − 1))` — dibulatkan ke rupiah terdekat (`Math.round`), untuk `t = 1..D`.
4. Subtotal tahun ke-`t`: `2 × biaya per semester tahun ke-t`.
5. Total biaya semester (setelah kenaikan): `Σ subtotal tahun`.
6. Total kenaikan (nominal): `total biaya semester − (dasar × N)`.
7. Persentase kenaikan total: `total kenaikan / (dasar × N) × 100` (tampil "—" jika `dasar × N = 0`, tetapi `S > 0` sehingga kasus ini tidak terjadi).
8. **Total biaya pendidikan** = `P + total biaya semester`.
9. Rata-rata biaya per semester = `total biaya semester / N` (dibulatkan ke rupiah terdekat).
10. Semua nominal yang ditampilkan dan dijumlahkan memakai nilai yang sudah dibulatkan per tahun, sehingga tabel rincian selalu konsisten dengan total.

Contoh (untuk pengujian):
`P = 5.000.000`, `S = 4.000.000`, `B = 1.000.000`, `D = 4`, `k = 10%`
- Tahun 1: 2 × 5.000.000 = 10.000.000
- Tahun 2: 2 × 5.500.000 = 11.000.000
- Tahun 3: 2 × 6.050.000 = 12.100.000
- Tahun 4: 2 × 6.655.000 = 13.310.000
- Total biaya semester = 46.410.000 → Total biaya pendidikan = 51.410.000

---

## 7. Fitur Tambahan

### 7.1 Grafik Batang (tanpa library)
- Satu batang per tahun studi, tinggi relatif terhadap subtotal tahun tertinggi.
- Label nominal disingkat (mis. "Rp10,0 jt") atau nilai penuh bila muat; tanggal/tahun ke- di bawah batang.
- Dibuat dengan elemen HTML + CSS (tinggi bar dihitung JS), punya `role="img"` dengan `aria-label` ringkasan.
- Tabel rincian tetap menjadi sumber data utama.

### 7.2 Cetak Hasil
- Tombol **Cetak Hasil** memanggil `window.print()`.
- `@media print` menyembunyikan header, navigasi, footer, form, tombol, dan riwayat; hanya menampilkan identitas (nama, jenjang), parameter input, ringkasan, tabel rincian, dan grafik.
- Nama pengguna dan tanggal cetak ikut tercetak.

### 7.3 Riwayat Simulasi (`localStorage`)
- Key: `simulasiBiayaPendidikan:riwayat`.
- Setiap perhitungan valid otomatis disimpan; maksimal **10** entri terbaru (yang lama terhapus).
- Satu entri berisi: `id`, `timestamp` (ISO), `nama`, `jenjang`, parameter input (`P, S, B, D, k`), `totalBiaya`, `totalKenaikan`.
- Ditampilkan terbaru di atas: tanggal/waktu, nama, jenjang, durasi, total biaya.
- Aksi: **Muat** (mengisi ulang form dengan parameter entri — termasuk format ribuan pada nominal Rupiah — memperbarui label SPP/UKT, menyembunyikan hasil lama, lalu memfokuskan field nama), hapus satu entri, bersihkan semua (dengan konfirmasi). Tombol Muat hanya tampil untuk entri dengan parameter lengkap dan valid.
- Jika `localStorage` tidak tersedia/penuh, simpan dilewati dan tampil pesan "Riwayat tidak dapat disimpan di browser ini." tanpa menggagalkan perhitungan.

---

## 8. Desain, Responsif, & Aksesibilitas

**Arah desain: "Buku catatan biaya pendidikan"** — hangat, terukur, dan tenang seperti lembar estimasi di atas kertas. Permukaan kertas krem, tinta gelap, aksen amber hemat, panel total biru tua, garis tipis, dan angka tabular. Detail khas: dial tema putar "Siang / Malam" yang menyatu di navbar dan tetap hadir di kapsul compact.

### 8.1 Token warna (CSS custom properties)

| Token | Terang | Gelap | Pemakaian |
|---|---|---|---|
| `--paper` | `#F6F3EC` | `#12110F` | Latar halaman |
| `--surface` / `--surface-raised` | `#FFFDF8` / `#ECE7DB` | `#191815` / `#23211D` | Kartu, panel, bidang terangkat |
| `--ink` / `--ink-2` | `#1C1B18` / `#37332D` | `#F0EBE1` / `#D4CBBD` | Teks utama & sekunder |
| `--muted` | `#6B6357` | `#A3998A` | Teks penjelas (kontras ≥ 4.5:1) |
| `--line` / `--line-strong` | `#E3DDD0` / `#C9C2B3` | `#2C2924` / `#3D3831` | Border tipis & pemisah |
| `--panel-deep` / `--on-deep` | `#1C2B45` / `#F6F3EC` | `#1E304E` / `#F4F0E8` | Panel total & pita CTA |
| `--on-deep-muted` / `--on-deep-accent` | `#B7C3D9` / `#F0C674` | `#B8C5DE` / `#F0C674` | Teks sekunder & aksen di panel gelap |
| `--accent` / `--accent-ink` | `#C47A12` / `#8A5305` | `#E0A43A` / `#F1C877` | Bar terakhir, garis aksen, teks aksen |
| `--accent-soft` / `--accent-line` | `#F6EAD5` / `#E4C99A` | `rgba(224,164,58,.14)` / `rgba(224,164,58,.3)` | Notice & disclaimer |
| `--focus` | `#1E3A8A` | `#9BB8F0` | Cincin fokus keyboard |
| `--success` / `--danger` | `#177A56` / `#B42318` | `#5CC99A` / `#FF8A80` | Status valid / error |
| `--radius` / `--radius-sm` | `16px` / `12px` | — | Radius kartu & kontrol |

Kontras teks utama, muted, aksen, dan panel total dicek ≥ 4.5:1 di kedua tema. Dilarang: gradient hue, glow, blob dekoratif, glassmorphism, shadow berat.

### 8.2 Tipografi

- **Heading/display:** Bricolage Grotesque (weight 500–600, letter-spacing rapat −0.02 s/d −0.035em).
- **Body/UI:** Plus Jakarta Sans (400–600, line-height 1.6).
- Keduanya **self-host** dari `assets/fonts/*.woff2` via `@font-face` (`font-display: swap`) — tanpa Google Fonts CDN.
- Angka finansial memakai `font-variant-numeric: tabular-nums`.
- Fallback: `system-ui, sans-serif`.

### 8.3 Navbar mengambang & dial tema (fitur khas)

- **Desktop — di atas halaman (scrollY ≤ 110px):** bar mengambang di tengah atas, lebar **maks. 800px**, tinggi **56px**, sudut 14px. Isi: brand (logo mark SVG + nama + tagline), menu 5 link (item aktif berlatar `--ink`), **dial tema 44×44px** (di kanan, sebelum CTA), dan CTA "Mulai Hitung". Posisi `fixed`.
- **Desktop — saat scroll > 110px:** bar mengecil mulus menjadi **kapsul gelap 92×44px berisi dua tombol**: ikon brand (`aria-label="Buka navigasi"`) dan dial tema. Tema tetap dapat diganti kapan pun tanpa tombol mengambang di luar navbar.
- **Klik tombol brand (desktop > 820px):** bar melebar kembali menampilkan seluruh navigasi + dial tema + tombol chevron untuk mengecilkan. Tertutup otomatis saat: klik chevron, klik di luar bar, tekan Escape, memilih link, halaman digulir lagi (kembali ke kapsul), atau scroll kembali ke atas. Kapsul compact **hanya aktif di desktop**; di mobile kontrol compact tetap `inert`.
- **Mobile (≤ 820px) — header atas ramping:** tanpa latar bar putih, sudut, border, atau bayangan; hanya **logo mark + nama "EduBiaya"** (tanpa tagline) di kiri dan **dial tema 44×44px** di ujung kanan, dengan latar transparan. Posisi `absolute` sehingga ikut tergulir hilang bersama halaman; tidak berubah menjadi kapsul compact. Menu desktop, CTA, dan chevron disembunyikan.
- **Mobile (≤ 820px) — bottom dock mengambang:** navigasi utama berupa **dock melayang fixed** di tengah bawah (`width: calc(100% - 24px)`, `max-width: 440px`, tinggi ±74px, radius 24px, border `--line`, bayangan lembut, jarak 10px + `env(safe-area-inset-bottom)` dari tepi bawah), urutan **Beranda, Panduan, Simulasi, FAQ, Tentang** (`aria-label="Navigasi mobile"`, `aria-current="page"` pada halaman aktif). Setiap tab memakai ikon di dalam lingkaran `.tab-ico` 36px di atas label; tab aktif mengangkat lingkarannya 12px ke atas dock dengan latar `--surface`, border, dan bayangan, sedangkan labelnya beraksen `--accent-ink`. Tab **Simulasi di tengah** selalu memakai lingkaran amber 46px (`--tab-primary-bg`) yang terangkat 24px dengan ring `--surface` 4px sebagai fitur utama; saat aktif ikon dan labelnya beraksen. Tinggi target sentuh tiap tab 56px; di ≤ 360px margin samping dock menjadi 8px. Konten diberi `padding-bottom` 108px + `env(safe-area-inset-bottom)` agar tidak tertutup dock maupun bubble yang terangkat.
- Aksesibilitas: `aria-expanded`/`aria-controls` untuk navbar desktop, target sentuh minimal 44px, fokus dikelola saat buka/tutup, `prefers-reduced-motion` mematikan transisi dan animasi.

### 8.4 Komponen & layout

- **Hero asimetris:** label eyebrow bergaris, H1 besar dengan garis bawah amber (bukan gradient text), paragraf lead, 2 tombol, baris meta dengan ikon centang; kanan: lembar estimasi bertumpuk berisi panel total biru tua, grafik batang 4 tahun berlabel nilai/tahun, dan rincian biaya.
- **Section:** tag seksi garis + teks amber, H2 display; daftar fitur bernomor dalam satu lembar bergaris; 3 langkah dengan nomor besar dan pemisah vertikal; pita CTA biru tua.
- **Tombol:** radius 10px; primer gelap (`--ink`), sekunder `--surface` dengan border; ikon SVG inline.
- **Ikon:** SVG inline gaya garis konsisten (stroke 1.8–2, `aria-hidden="true"`), tanpa emoji sebagai ikon. Logo mark: topi wisuda + koin amber dalam kotak gelap.
- **Kartu hasil:** kartu total navy gelap dengan angka besar, kartu statistik kertas, tabel rincian (header tegas, dapat digulir horizontal di layar sempit; di mobile diganti kartu per tahun), grafik batang per tahun (batang terakhir amber), riwayat simulasi berupa daftar kartu. Di mobile ringkasan memakai grid statistik 2 kolom (kartu total selebar penuh) dan meta hasil menjadi grid 2 kolom dengan label kecil di atas nilai.
- **Form:** label jelas, input radius 12px border `--line-strong`, focus ring navy, pesan error merah di bawah field, grid 2 kolom desktop / 1 kolom mobile.
- **Footer:** border atas tipis, brand/kredit + nav link, teks muted.

### 8.5 Gerak & interaksi

- Durasi 150–380ms ease-out; perubahan navbar, putaran dial tema, dan transisi ganti tema memakai `cubic-bezier(.22, 1, .36, 1)`.
- **Skeleton loading & pindah halaman:** saat halaman dimuat, overlay `page-loader` menampilkan blok skeleton shimmer (gradien bergerak 1.4 detik) sesuai tema terang/gelap lalu fade-out dan dihapus setelah `load` + ±300ms. Di desktop overlay menutupi seluruh layar termasuk navbar (dengan blok `loader-nav`). Di mobile (≤ 820px) `page-loader` memakai `z-index: 45` — di bawah header (`z-index: 50`) dan bottom dock (`z-index: 60`) — dan `loader-nav` disembunyikan sehingga header + dock tetap terlihat di atas skeleton. Saat tab dock diklik (klik kiri tanpa modifier, bukan reduced motion), JS mencegah navigasi sejenak, memindahkan `aria-current`, menampilkan skeleton overlay, lalu berpindah halaman setelah ±70ms; halaman baru kembali menampilkan skeleton yang sama sampai siap sehingga dock tidak pernah hilang. Event `pageshow` dari bfcache menghapus skeleton basi dan menyinkronkan tab aktif. `prefers-reduced-motion` melewati intercept dan skeleton sehingga navigasi langsung. Saat **Hitung Biaya** valid, area hasil menampilkan skeleton shimmer ±420ms, lalu konten hasil fade-in (`result-reveal`) dan grafik batang tumbuh. Skeleton diberi `aria-hidden="true"`; ringkasan hasil tetap `aria-live="polite"`.
- Umpan balik hover berupa perubahan warna/border dan tekan tombol `scale(.98)`; tidak ada lift kartu. Fokus keyboard selalu terlihat.
- `@media (prefers-reduced-motion: reduce)` menonaktifkan transisi/animasi.

### 8.6 Responsif

- Mobile-first; breakpoint utama **820px** (header ramping, bottom tab bar, kapsul compact khusus desktop), **980px** (hero & grid hasil), dan **680px** (form, langkah, kartu hasil mobile).
- Form 1 kolom di mobile, 2 kolom di desktop. Pada ≤ 680px: statistik hasil 2 kolom (total selebar penuh), meta hasil grid 2 kolom, tabel rincian disembunyikan dan diganti kartu per tahun (`#resultYearCards`, datanya dibangun dari perhitungan yang sama); grafik tetap tampil dengan label lebih rapat. Saat mencetak, tabel ditampilkan kembali dan kartu tahun disembunyikan.
- Di mobile, header atas hanya berisi logo + dial tema (kanan) dan ikut tergulir; bottom dock melayang di tengah bawah dengan ruang aman (`env(safe-area-inset-bottom)`), konten diberi clearance 108px, dan disembunyikan saat mencetak. Semua target sentuh yang terlihat (header, tab bar, tombol, tautan footer, skip-link, brand) minimal 44px.
- Diuji pada lebar 320px, 360px, 390px, 768px, dan 1440px di kedua tema tanpa overflow horizontal yang tidak disengaja.

### 8.7 Aksesibilitas

- Struktur semantik: `header`, `nav`, `main`, `section`, `footer`; heading berurutan.
- Semua input punya `<label for>`; error terhubung via `aria-describedby`; invalid memakai `aria-invalid="true"`.
- Area hasil memakai `aria-live="polite"`; error utama `role="alert"`.
- Accordion FAQ dapat dioperasikan keyboard (Enter/Space), dengan `aria-expanded`. Bottom tab bar adalah `<nav aria-label="Navigasi mobile">` berisi tautan biasa yang dapat difokus dan tetap berfungsi tanpa JS, dengan `aria-current="page"` pada tab aktif; saat tab diklik, `aria-current` langsung pindah ke tujuan sebelum skeleton tampil.
- Toggle tema memakai `role="switch"`, `aria-checked`, dan `aria-label`; dapat dioperasikan dengan Enter/Space. Bottom tab bar memakai `z-index` 60 di atas konten dan overlay skeleton mobile memakai `z-index` 45; `page-loader` `aria-hidden="true"` dan `pointer-events: none` sehingga header dan dock tetap dapat diinteraksi selama skeleton tampil.
- Kapsul compact hanya dipakai di desktop: tombol brand memakai `aria-controls="primaryNav"` / label "Buka navigasi" dengan `aria-expanded`; di mobile kapsul dan tombolnya `inert`, dan header ramping tetap dapat difokus.
- Fokus keyboard terlihat jelas; state fokus tidak tertutup navbar fixed.

### 8.8 Tema terang / gelap

- `js/theme.js` dimuat sinkron di `<head>` agar tema tersimpan atau preferensi sistem (`prefers-color-scheme`) diterapkan sebelum render tanpa kilatan.
- Pilihan pengguna disimpan di `localStorage` dengan kunci `edubiaya:tema` (`light` / `dark`); jika penyimpanan diblokir, tema tetap berganti untuk sesi berjalan dan pilihan manual itu tidak ditimpa perubahan preferensi sistem.
- Toggle berupa dial putar di navbar (kanan, sebelum CTA) dan versi kembarnya di kapsul compact; keduanya disinkronkan. Panah dial berputar 180° dan ikon matahari/bulan berganti.
- Saat tema diganti, View Transitions API (`document.startViewTransition`) menampilkan tema baru lewat **lingkaran yang melebar dari tombol tema** (±560ms, animasi `clip-path` pada `::view-transition-new(root)`). Bila API tidak tersedia atau pengguna menekan lagi saat transisi berjalan, fallback crossfade warna memakai kelas sementara `theme-switching` (±420ms). `prefers-reduced-motion` mengganti tema tanpa animasi.
- Saat mencetak, token dipaksa ke palet terang dan seluruh chrome (navbar, toggle, footer, form, riwayat) disembunyikan.

---

## 9. Kriteria Penerimaan (Acceptance Criteria)

1. Kelima halaman ada, saling terhubung lewat navigasi, dan menandai halaman aktif.
2. CSS dan JS berasal dari file eksternal (`css/style.css`, `js/theme.js`, `js/main.js`, `js/simulasi.js`) — tidak ada `<style>` atau `<script>` inline berisi logika.
3. Website berjalan dengan membuka `index.html` langsung di browser tanpa server.
4. Form memiliki minimal: nama, jenjang, biaya pendaftaran, SPP/UKT, biaya semester, durasi, dan kenaikan biaya per tahun.
5. Input tidak valid (kosong, negatif, huruf, di luar batas) menampilkan pesan error dan tidak menghasilkan perhitungan.
6. Input valid + klik **Hitung** menampilkan total biaya pendidikan, total kenaikan, rincian per tahun, dan grafik secara otomatis.
7. Hasil contoh di bagian 6 menghasilkan total **Rp51.410.000**.
8. `k = 0%` menghasilkan total biaya semester = `(S + B) × N` tanpa kenaikan.
9. Label SPP/UKT berubah sesuai jenjang yang dipilih.
10. Tombol **Cetak Hasil** membuka dialog cetak dan hasil cetak hanya memuat area hasil (terverifikasi lewat print preview).
11. Riwayat tersimpan di `localStorage`, maksimal 10, dapat dihapus satu per satu dan bersihkan semua; tetap ada setelah halaman di-refresh.
12. Tampilan rapi dan dapat digunakan pada lebar 360px, 768px, dan 1280px tanpa overflow horizontal yang tidak disengaja.
13. Tidak ada library/framework/CDN eksternal — website berfungsi penuh secara offline.
14. Navbar mengambang berfungsi sesuai 8.3: di desktop penuh di atas halaman, mengecil jadi kapsul 92×44px berisi tombol brand dan dial tema saat scroll > 110px, melebar saat tombol brand diklik, dan dapat dikecilkan lagi (chevron / klik luar / Escape / pilih link / scroll lagi). Di mobile, header atas hanya logo + dial tema transparan yang ikut tergulir; navigasi utama berupa bottom dock melayang fixed 5 tab dengan bubble ikon terangkat (tab aktif naik, Simulasi selalu memakai bubble amber di tengah).
15. Font Bricolage Grotesque & Plus Jakarta Sans dimuat dari `assets/fonts/*.woff2` (tanpa request ke Google Fonts).
16. Palet dan token warna mengikuti 8.1 — tanpa gradient hue, glow, atau blob.
17. Toggle Siang/Malam berfungsi di kelima halaman, mengikuti preferensi sistem bila belum dipilih, tersimpan setelah refresh, dan hasil cetak tetap terang di kedua tema.
18. Skeleton shimmer tampil saat halaman dimuat (terang & gelap, lalu fade-out) dan saat Hitung Biaya sebelum hasil fade-in; di mobile, berpindah tab lewat bottom dock menampilkan skeleton konten sementara header dan dock tetap terlihat, lalu halaman baru dimuat dan tab aktif tersinkron. Pergantian tema memakai animasi reveal lingkaran dari tombol tema (fallback crossfade) dan dimatikan pada `prefers-reduced-motion`.
19. Pada ≤ 680px, hasil simulasi menampilkan statistik 2 kolom, meta grid 2 kolom, dan rincian per tahun berupa kartu (tanpa scroll horizontal); saat cetak tabel rincian tampil kembali dan kartu disembunyikan; target sentuh terlihat ≥ 44px.

---

## 10. Pemetaan ke Ketentuan Tugas

| Ketentuan Tugas | Pemenuhan |
|---|---|
| HTML5 | Struktur semantik di 5 halaman |
| CSS3 | `css/style.css` eksternal, responsif |
| JavaScript | `js/main.js`, `js/simulasi.js` eksternal |
| Min. 4–5 halaman/navigasi | 5 halaman: Beranda, Simulasi, Panduan, FAQ, Tentang |
| Min. 1 fitur simulasi | Simulasi biaya pendidikan + kenaikan per tahun |
| Form input data pengguna | Form di `simulasi.html` (termasuk nama pengguna) |
| Hasil otomatis setelah tombol hitung | Tombol **Hitung** → ringkasan, tabel, grafik |
| Validasi input JS | Aturan di bagian 5 |
| CSS & JS eksternal | Ya, tanpa inline logic |
| Tanpa server backend | File statis, data di `localStorage` |

---

## 11. Asumsi & Risiko

- Pembulatan per tahun dapat membuat total sedikit berbeda dari perhitungan bunga majemuk presisi; ini disengaja agar rincian dan total konsisten.
- Data `localStorage` hanya tersimpan di browser/perangkat pengguna dan bisa hilang jika data browser dibersihkan.
- Hasil adalah estimasi, bukan tagihan resmi; disclaimer ditampilkan di halaman Tentang dan Beranda.
