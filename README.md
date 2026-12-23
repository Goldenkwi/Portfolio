# MarCoding — Personal Portfolio

Next.js App Router, Tailwind CSS, PostgreSQL, dan Three.js. Lihat [desain teknis dan diagram](docs/desain-teknis.md) untuk keputusan implementasi berdasarkan SRS v1.0.

## Jalankan lokal

1. Jalankan PostgreSQL lokal dan buat database kosong, misalnya `portfolio`.
2. Salin `.env.example` ke `.env.local`. Isi `DATABASE_URL`, ganti `UPLOAD_DIR` dengan direktori absolut persisten yang bisa ditulis pengguna aplikasi, dan isi `SESSION_SECRET` dengan `openssl rand -hex 32`.
3. Terapkan skema: `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/schema.sql`. Ekspor `DATABASE_URL` di terminal terlebih dahulu atau berikan connection string langsung ke `psql`.
4. `npm ci` lalu `npm run dev`. Buka [http://localhost:3000](http://localhost:3000).

Galeri dan Journey menampilkan data asli yang dipublikasikan dari `/admin`; database dimulai kosong. Halaman publik dan viewer dapat dipratinjau tanpa kredensial pihak ketiga.

## Hubungkan integrasi

Gunakan `APP_URL` sebagai origin kanonis. Daftarkan callback berikut di aplikasi penyedia masing-masing:

| Aplikasi | Callback relatif terhadap `APP_URL` |
| --- | --- |
| GitHub OAuth App khusus Admin | `/api/auth/admin/github/callback` |
| GitHub OAuth App khusus demo | `/api/auth/demo/github/callback` |
| Google OAuth Web Client khusus demo | `/api/auth/demo/google/callback` |

Isi `ADMIN_GITHUB_ID` dengan nilai numerik `id` dari GitHub API. Masukkan client ID dan secret masing-masing aplikasi di `.env.local` atau environment VPS. Isi kedua key Midtrans dari **Sandbox**. Snap menampilkan metode yang aktif di pengaturan Sandbox.

## Jalankan di VPS

- Terapkan `database/schema.sql`, jalankan `npm ci`, `npm run build`, lalu `npm run start` sebagai satu proses aplikasi. Pakai Node.js 22+ dan PostgreSQL 14+.
- Pasang reverse proxy HTTPS, isi `APP_URL` dengan URL HTTPS, dan batasi akses langsung ke port Next.js. Set `TRUSTED_IP_HEADER`, misalnya `X-Real-IP`, lalu timpa header tersebut di proxy (`proxy_set_header X-Real-IP $remote_addr;` pada Nginx). Izinkan body hingga sedikit di atas 2 MiB; aplikasi memvalidasi file maksimum 2 MiB. Rate limit Sandbox: lima permintaan per menit per IP pada satu proses.
- Simpan PostgreSQL dan `UPLOAD_DIR` di volume persisten terpisah dari build. Aplikasi mencatat file yang perlu dibersihkan di PostgreSQL dan mencoba ulang setiap menit jika penghapusan gagal. Jadwalkan backup PostgreSQL dan direktori gambar bersama, saat tidak ada penulisan admin, dan uji restore sebelum dipakai produksi.

## Kredit

Model [Free Medieval Helmet](https://sketchfab.com/3d-models/free-medieval-helmet-5c52e9c3fac34406a1d4e4493f3b0160) oleh Butanero, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), dikompresi ke Draco dan dirender dengan Three.js. Ilustrasi fallback dibuat dengan Gemini Nano Banana. Accordion, Tabs, dan Toast berasal dari [UI Library](https://uilibrary.dev/docs).

### Home artwork

- [Macintosh 128K](https://commons.wikimedia.org/wiki/File:Macintosh_128k_transparency.png), Grm wnr, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The original PNG is unchanged; the CSS-styled adaptation with a smile is also available under CC BY-SA 3.0.
- Temporary Unsplash photographs: [desk](https://images.unsplash.com/photo-1498050108023-c5249f4df085), [arcade](https://images.unsplash.com/photo-1550745165-9bc0b252726f), [board](https://images.unsplash.com/photo-1518770660439-4636190af475). Home replaces the shortcut links with up to three published projects.

- About paintings (public domain, Wikimedia Commons): [The Alchemist](https://commons.wikimedia.org/wiki/File:Joseph_Wright_of_Derby_The_Alchemist.jpg), [Philosopher in Meditation](https://commons.wikimedia.org/wiki/File:Rembrandt_-_The_Philosopher_in_Meditation.jpg), [The Accolade](https://commons.wikimedia.org/wiki/File:Accolade_by_Edmund_Blair_Leighton.jpg).
- Footer ASCII: sampled from the hands in Michelangelo’s [The Creation of Adam](https://commons.wikimedia.org/wiki/File:Michelangelo_-_Creation_of_Adam_(cropped).jpg).
- Knight: Kay Lousberg, [KayKit Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0), CC0. Idle clip retained, Draco compressed.
