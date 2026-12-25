# Product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Satu mahasiswa yang mengelola dua program akademik (double degree) dalam satu aplikasi, pada perangkat Android pribadinya sendiri. Tidak ada akun, login, atau profil; tidak ada pengguna lain atau perangkat lain. Situasi pemakaian: sepanjang hari di ponsel, sering tanpa koneksi internet, saat berpindah kelas atau mengingat deadline tugas. Pekerjaan yang ditangani: mengetahui kelas berikutnya, sisa kelas hari ini, dan tugas paling mendesak, lalu memperbaiki data jadwal/tugasnya sendiri.

## Product Purpose

Aplikasi mobile pribadi untuk mahasiswa: jadwal kuliah mingguan dan tugas akademik dalam satu layar utama **Hari Ini**. Menjawab empat pertanyaan harian — kelas apa berikutnya (jam, ruang), masih berapa kelas lagi hari ini, tugas apa yang paling mendesak, dan bagaimana mengubah jadwal/tugas itu. Berhasil bila informasi paling mendesak selalu di atas (kelas berikutnya lebih dulu, lalu tugas dengan deadline terdekat), semua berfungsi tanpa internet, dan pengguna dapat menambah/mengubah/menghapus datanya sendiri tanpa menyentuh kode.

## Positioning

Satu-satunya layar utama yang menggabungkan jadwal kuliah mingguan berulang dan tugas ber-deadline untuk mahasiswa yang menjalani dua program akademik sekaligus, dengan identitas mata kuliah bersama (satu mata kuliah → banyak sesi jadwal + banyak tugas), 100% lokal di SQLite tanpa akun, server, atau sinkronisasi, dan pengingat kelas yang hanya berupa notifikasi lokal yang direkonsiliasi dari data SQLite. Tidak ada cloud, tidak ada multi-perangkat, tidak ada backup otomatis.

## Operating Context

- Dipakai pada ponsel Android (target pengujian Android 10 / API 29, minSdk 24), orientasi potret, tema mengikuti sistem (light/dark). iOS kompatibel secara kode tetapi belum menjadi target pengujian; web bukan target produk.
- Seluruh teks antarmuka berbahasa Indonesia; jam format 24 jam (`HH:mm`), tanggal panjang (`Senin, 26 Oktober 2026`); waktu lokal perangkat tanpa asumsi zona waktu kampus.
- Data dimasukkan dan diperbaiki manual oleh pengguna lewat layar pengelolaan Jadwal dan Tugas yang dibuka dari Hari Ini (tanpa tab navigator).
- Jadwal adalah sesi mingguan berulang (hari, jam mulai, jam selesai, ruang opsional, menit pengingat 0–1440) — bukan kejadian bertanggal. Tugas punya deadline absolut dan relasi opsional ke mata kuliah ("Tugas mandiri" bila kosong).
- Pengingat kelas lokal berbunyi pada jam mulai − menit pengingat; `0` berarti tepat saat kelas dimulai; lintas tengah malam jatuh pada hari sebelumnya; pengiriman best-effort tanpa exact alarm.
- Build Android lewat EAS Build; pengujian perangkat mengikuti `ANDROID_TESTING.md`.

## Capabilities and Constraints

**Termasuk ruang lingkup:** layar Hari Ini (kelas berikutnya/berlangsung, sisa kelas, daftar tugas belum selesai); CRUD jadwal mingguan; CRUD tugas (termasuk tandai selesai/buka kembali); identitas mata kuliah konsisten dengan relasi opsional; penyimpanan SQLite lokal persisten (`hari-ini.db`) dengan skema berversi dan migrasi aditif; notifikasi lokal terjadwal per jadwal (channel Android `class-reminders`, izin hanya lewat aksi pengguna, rekonsiliasi idempoten tanpa `cancelAllScheduledNotificationsAsync`).

**Batasan produk (tidak boleh ditambahkan tanpa persetujuan eksplisit):** backend/API server/akun/autentikasi; sinkronisasi cloud atau multi-perangkat; push notification dari server (hanya notifikasi lokal; dilarang Expo Push Token/FCM); integrasi kalender eksternal; fitur di luar PRD (nilai/IPK, presensi, catatan kuliah); dependency baru tanpa alasan teknis; perubahan yang menghapus/mereset data pengguna; mengubah `targetSdk`/konfigurasi native untuk memaksa build.

**Aturan data:** semua data operasional di SQLite; tidak ada SQL di komponen UI; semua nilai pengguna sebagai parameter terikat; migrasi hanya aditif + backfill dalam satu transaksi (`PRAGMA user_version`); seed contoh hanya ditulis migrasi v1 dan tidak pernah dijalankan ulang/diubah untuk skenario uji; jangan menghapus/menurunkan skema; uji migrasi pada salinan/sintetis.

**Batasan operasional:** tidak ada backup otomatis atau pemulihan cloud — data hanya ada di perangkat; kegagalan baca/tulis ditampilkan sebagai pesan jelas, bukan crash senyap; tidak ada telemetri, analytics, request jaringan saat runtime, atau kredensial di repo.

**Belum diputuskan / terbuka:** layar kelola mata kuliah termasuk ganti nama identitas (FR-B7, P2, belum diminta); notifikasi deadline tugas (K10, PRD belum menetapkan aturannya); kualitas pengalaman notifikasi native belum diverifikasi di perangkat.

## Brand Commitments

- Nama produk: **Kelas Hari Ini** (slug `kelas-hari-ini`, package Android `com.afterhours.kelashariini`).
- Bahasa antarmuka: Indonesia; format waktu 24 jam dan tanggal panjang Indonesia.
- Sumber kebenaran visual yang mengikat ada di `DESIGN_BRIEF.md` dan `lib/tokens.ts` (arah tenang/editorial, tanpa gradient/bayangan/glassmorphism, warna semantik hanya untuk status dan selalu berlabel teks). Jangan menduplikasi atau memperluas nilai visual di luar dokumen itu.

## Evidence on Hand

- `PRD.md` — kebutuhan produk, kriteria penerimaan, batasan, roadmap.
- `DESIGN_BRIEF.md` + `lib/tokens.ts` — sumber kebenaran visual dan token.
- `IMPLEMENTATION_STATUS.md` — status nyata kode vs pengujian, masalah diketahui, status EAS.
- `ANDROID_TESTING.md` — prosedur build EAS dan checklist uji perangkat.
- `tests/` — 191 test permanen (`npm test`) untuk lapisan data & logika; tidak mencakup komponen `.tsx`/hook.
- Data contoh di seed hanya ilustratif (4 jadwal, 4 tugas), bukan data kampus terverifikasi.
- Tidak ada bukti APK/perangkat dari repository ini: semua status UI dan notifikasi native berstatus BELUM DIUJI; tidak ada testimoni, pengguna eksternal, studi kasus, atau materi pemasaran.

## Product Principles

1. **Urgensi lebih dulu, satu layar.** Kelas berikutnya → sisa kelas → tugas dengan deadline terdekat; tidak ada tab navigator.
2. **Lokal itu inti produk.** Tanpa akun, server, cloud, atau sinkronisasi; tidak ada backup otomatis atau pemulihan cloud.
3. **Data pengguna tidak boleh hilang.** Migrasi aditif, seed idempoten, gagal dengan pesan jelas, isian tidak hilang.
4. **Mata kuliah adalah identitas, jadwal dan tugas adalah kejadian.** Satu mata kuliah dipakai bersama banyak sesi dan banyak tugas.
5. **Tenang dan berlabel teks.** Semua status punya label tekstual (bukan hanya warna), kontras dan aksesibilitas dijaga, bahasa Indonesia konsisten.

## Accessibility & Inclusion

- Semua status punya label teks; jangan mengandalkan warna.
- Target sentuh aksi ≥ 48×48 dp; target kontras WCAG AA (4.5:1 teks biasa, 3:1 teks besar) diperiksa sebelum rilis.
- Teks mengikuti `fontScale`; judul/nama panjang membungkus tanpa ellipsis; aman untuk layar < 360 dp.
- Kartu dibacakan sebagai satu kesatuan; waktu diucapkan sebagai jam, bukan deretan angka; safe area perangkat dipakai.
