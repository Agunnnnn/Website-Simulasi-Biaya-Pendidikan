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
- Desain responsif (mobile, tablet, desktop) dan aksesibilitas dasar.

### Tidak Termasuk (Out of Scope)
- Login, akun, database, backend, API.
- Framework/library/CSS eksternal (Bootstrap, Tailwind, Chart.js, jQuery, dll.).
- Pembayaran nyata atau integrasi data resmi institusi.
- Multi-bahasa, dark mode, PWA.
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
│   ├── main.js         # Navbar floating pill + menu mobile + accordion FAQ
│   └── simulasi.js     # Validasi, perhitungan, grafik, riwayat, cetak
└── assets/
    └── fonts/
        ├── bricolage-grotesque-latin.woff2   # Heading (400–800)
        └── plus-jakarta-sans-latin.woff2     # Body/UI (400–800)
```

Semua halaman berbagi header floating pill (brand + navigasi 5 halaman + CTA) dan footer yang sama. Halaman aktif ditandai (`aria-current="page"`). Brand sementara: **EduBiaya** dengan tagline "Simulasi biaya pendidikan". `preview/desain.html` hanya referensi desain dan tidak disertakan dalam folder final.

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
  - Tabel rincian per tahun: Tahun ke-, Biaya per semester, Subtotal tahun, Kenaikan tahunan (selisih terhadap tahun sebelumnya).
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
| Biaya pendaftaran (Rp) | `number` / input teks numerik | Wajib, angka bulat ≥ 0, ≤ 1.000.000.000 | "Biaya pendaftaran harus berupa angka 0–1.000.000.000." |
| SPP/UKT per semester (Rp) | `number` | Wajib, angka > 0, ≤ 1.000.000.000 | "SPP/UKT harus lebih dari 0." |
| Biaya semester lainnya (Rp) | `number` | Wajib, angka bulat ≥ 0, ≤ 1.000.000.000 (mis. buku, praktikum, seragam) | "Biaya semester tidak boleh negatif." |
| Durasi studi | `number` | Wajib, bilangan bulat 1–8 tahun (otomatis 2 semester/tahun) | "Durasi studi 1–8 tahun." |
| Kenaikan biaya per tahun (%) | `number` | Wajib, angka 0–100, boleh desimal (mis. 7,5) | "Kenaikan biaya harus 0–100%." |

Catatan input:
- Menerima angka dengan pemisah ribuan/desimal Indonesia? **Tidak** — gunakan `type="number"` (standar browser) agar validasi dan konversi sederhana.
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
- Aksi: hapus satu entri, bersihkan semua (dengan konfirmasi).
- Jika `localStorage` tidak tersedia/penuh, simpan dilewati dan tampil pesan "Riwayat tidak dapat disimpan di browser ini." tanpa menggagalkan perhitungan.

---

## 8. Desain, Responsif, & Aksesibilitas

**Arah desain: "Modern Neo-Swiss"** — grid bersih dan rapi ala Swiss, dengan detail modern yang tidak terasa seperti template umum. Referensi visual saat perancangan: `preview/desain.html` (tidak disertakan dalam folder final).

### 8.1 Token warna (CSS custom properties)

| Token | Nilai | Pemakaian |
|---|---|---|
| `--paper` | `#F7F6F2` | Latar halaman (off-white hangat) |
| `--surface` | `#FFFFFF` | Kartu & panel |
| `--ink` | `#101828` | Teks utama, tombol primer, kartu gelap |
| `--ink-2` | `#1D2939` | Teks sekunder kuat |
| `--muted` | `#5D6878` | Teks penjelas (kontras ≥ 4.5:1) |
| `--line` / `--line-strong` | `#E6E2D8` / `#D8D3C6` | Border tipis & pemisah |
| `--navy` / `--navy-dark` | `#1E3A8A` / `#162C66` | CTA header, aksen data, panel total |
| `--amber` / `--amber-soft` | `#D97706` / `#FDF0DC` | Aksen hangat non-teks (bar grafik, titik, ikon) |
| `--amber-ink` | `#9A5B05` | Teks aksen hangat di latar terang (tag seksi, kenaikan tahunan, nomor menu) agar kontras ≥ 4.5:1 |
| `--success` | `#047857` | Indikator valid/positif |
| `--shadow-sm/md/lg` | sesuai preview | Elevasi kartu & pill |
| `--radius` | `24px` | Radius kartu (pill = `999px`) |

Dilarang: gradien ungu/pink ala AI, glassmorphism berlebihan, shadow berat.

### 8.2 Tipografi

- **Heading/display:** Bricolage Grotesque (weight 600–700, letter-spacing rapat −0.02 s/d −0.035em).
- **Body/UI:** Plus Jakarta Sans (400–600, line-height 1.6).
- Keduanya **self-host** dari `assets/fonts/*.woff2` via `@font-face` (`font-display: swap`) — tanpa Google Fonts CDN.
- Angka finansial memakai `font-variant-numeric: tabular-nums`.
- Fallback: `system-ui, sans-serif`.

### 8.3 Navbar floating pill (fitur khas)

- **Di atas halaman (scrollY ≤ 110px):** pill mengambang di tengah atas, lebar **maks. 740px** (± setengah lebar layar desktop) dan tinggi **54px**. Isi: brand (logo mark SVG + nama + tagline), menu 5 link dalam sub-pill (item aktif berlatar `--ink`), dan CTA "Mulai Hitung". Posisi `fixed`.
- **Saat scroll > 110px:** pill mengecil mulus (transisi ±340ms) menjadi **bulatan gelap 44×44px berisi icon brand saja** di tengah atas. `aria-label="Buka navigasi"`.
- **Klik bulatan (desktop > 820px):** pill melebar kembali menampilkan seluruh navigasi + tombol chevron untuk mengecilkan. Tertutup otomatis saat: klik chevron, klik di luar pill, tekan Escape, memilih link, halaman digulir lagi (kembali menjadi bulatan logo), atau scroll kembali ke atas.
- **Mobile (≤ 820px):** tombol menu bulat di sisi kanan pill; saat compact, klik bulatan membuka **menu sheet layar penuh** berisi link bernomor besar (01–05) + CTA. Tutup via tombol X / Escape / pilih link.
- Aksesibilitas: `aria-expanded`, `aria-controls`, fokus dikelola saat buka/tutup, target sentuh minimal 44px, `prefers-reduced-motion` mematikan transisi.

### 8.4 Komponen & layout

- **Hero asimetris:** label eyebrow berpill dengan titik amber, H1 besar dengan stabilo amber (bukan gradient text), paragraf lead, 2 tombol pill, baris meta dengan ikon centang; kanan: kartu hasil mengambang (panel total navy gelap + grafik batang mini) dengan 2 badge float.
- **Section:** tag seksi garis + teks amber, H2 display, grid bento 3 kartu (satu kartu gelap `--ink` untuk aksen), radius 24px, border hairline 1px, hover lift halus.
- **Tombol:** pill; primer gelap (`--ink`, hover `--navy`), sekunder putih dengan border; ikon SVG inline.
- **Ikon:** SVG inline gaya garis konsisten (stroke 1.8–2, `aria-hidden="true"`), tanpa emoji sebagai ikon. Logo mark: topi wisuda + koin amber dalam kotak gelap.
- **Kartu hasil:** kartu total navy gelap dengan angka besar, kartu statistik kertas, tabel rincian (header tegas, dapat digulir horizontal di layar sempit), grafik batang per tahun (batang terakhir amber), riwayat simulasi berupa daftar kartu.
- **Form:** label jelas, input radius 12px border `--line-strong`, focus ring navy, pesan error merah di bawah field, grid 2 kolom desktop / 1 kolom mobile.
- **Footer:** border atas tipis, brand/kredit + nav link, teks muted.

### 8.5 Gerak & interaksi

- Durasi 150–250ms ease-out; navbar morph 340ms `cubic-bezier(.22, 1, .36, 1)`.
- Hover lift tombol/kartu maksimal 1–3px; fokus keyboard selalu terlihat.
- `@media (prefers-reduced-motion: reduce)` menonaktifkan transisi/animasi.

### 8.6 Responsif

- Mobile-first; breakpoint utama **820px** (nav mobile) dan **980px/620px** (grid hero, bento, form, tabel).
- Form 1 kolom di mobile, 2 kolom di desktop. Tabel rincian dapat digulir horizontal di layar sempit.
- Diuji pada lebar 360px, 768px, 1024px, 1440px tanpa overflow horizontal yang tidak disengaja.

### 8.7 Aksesibilitas

- Struktur semantik: `header`, `nav`, `main`, `section`, `footer`; heading berurutan.
- Semua input punya `<label for>`; error terhubung via `aria-describedby`; invalid memakai `aria-invalid="true"`.
- Area hasil memakai `aria-live="polite"`; error utama `role="alert"`.
- Accordion FAQ dan menu mobile dapat dioperasikan keyboard (Enter/Space/Escape), dengan `aria-expanded`.
- Fokus keyboard terlihat jelas; state fokus tidak tertutup navbar fixed.

---

## 9. Kriteria Penerimaan (Acceptance Criteria)

1. Kelima halaman ada, saling terhubung lewat navigasi, dan menandai halaman aktif.
2. CSS dan JS berasal dari file eksternal (`css/style.css`, `js/simulasi.js`, `js/main.js`) — tidak ada `<style>` atau `<script>` inline berisi logika.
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
14. Navbar floating pill berfungsi sesuai 8.3: penuh di atas halaman, mengecil jadi bulatan icon saat scroll > 110px, melebar saat diklik, dapat dikecilkan lagi (chevron / klik luar / Escape / pilih link / scroll lagi), dan di mobile membuka menu sheet layar penuh.
15. Font Bricolage Grotesque & Plus Jakarta Sans dimuat dari `assets/fonts/*.woff2` (tanpa request ke Google Fonts).
16. Palet dan token warna mengikuti 8.1 — tanpa gradien ungu/pink.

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
