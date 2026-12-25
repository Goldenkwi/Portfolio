# MarCoding — Personal Portfolio

Next.js App Router, Tailwind CSS, PostgreSQL, dan Three.js. Lihat [desain teknis dan diagram](docs/desain-teknis.md) untuk keputusan implementasi berdasarkan SRS v1.0.

## Jalankan lokal

1. Jalankan PostgreSQL lokal dan buat database kosong, misalnya `portfolio`.
2. Salin `.env.example` ke `.env.local`. Isi `DATABASE_URL`, ganti `UPLOAD_DIR` dengan direktori absolut persisten yang bisa ditulis pengguna aplikasi, dan isi `SESSION_SECRET` dengan `openssl rand -hex 32`.
3. Terapkan skema: `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/schema.sql`. Ekspor `DATABASE_URL` di terminal terlebih dahulu atau berikan connection string langsung ke `psql`.
4. `npm ci` lalu `npm run dev`. Buka [http://localhost:3000](http://localhost:3000).

Proyek pilihan beserta studi kasusnya ada di `src/features/portfolio/projects.ts`. Infografis tiap proyek ada di `src/features/portfolio/components/infographics` dan dihubungkan lewat slug di `index.ts`; cerita di bawahnya (simulator LaporKu, pencarian Notes RAG, status Cheva Laundry) ada di `components/cases`. Proyek dan milestone yang dipublikasikan dari `/admin` ikut tampil di Projects dan Journey; database dimulai kosong. Halaman publik dan viewer dapat dipratinjau tanpa kredensial pihak ketiga.

Selama adegan WebGL dan kanvas dimuat, tiap halaman memutar pembukanya sendiri. Aturan bersamanya (batas tunggu, tab di latar belakang, script yang tidak pernah datang) ada di `src/features/portfolio/opening.ts`. Tanpa JavaScript, dengan gerakan yang dikurangi, atau tanpa WebGL, halaman langsung tampil lengkap.

Warna dan huruf diatur di bagian atas `src/app/site.css`. Section cakram di Home (`.work`) sengaja memakai huruf dan warna krem sendiri. Teks yang seharusnya tulisan tangan memakai font `Note`, untuk sementara IBM Plex Mono; ganti `@font-face`-nya di `src/app/infographics.css` saat font dari tulisan tangan asli sudah ada.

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

## Deploy otomatis

Setiap push ke `main` langsung naik ke [marwebsite.my.id](https://marwebsite.my.id). `.github/workflows/deploy.yml` membangun situs di GitHub, lalu mengirim hasilnya ke server lewat SSH. Di sana `.github/deploy-on-server.sh` memasangnya di folder baru, mencobanya di port cadangan, baru memindahkan situs ke versi itu. Kalau salah satu langkah gagal, versi yang sedang tayang tidak berubah. Prosesnya bisa dilihat di tab **Actions**.

- Environment `production` di GitHub menyimpan `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY`, dan `DEPLOY_KNOWN_HOSTS`, dan hanya bisa dipakai dari branch `main`. Kunci SSH itu hanya bisa menjalankan skrip deploy.
- Yang berjalan di server adalah salinan skripnya, `~/marwebsite/deploy.sh`. Setelah mengubah skrip di repositori, salin lagi ke sana.
- Untuk kembali ke versi sebelumnya, jalankan `git revert` lalu push. Server juga menyimpan tiga versi terakhir di `~/marwebsite/releases`.

## Kredit

Model [Free Medieval Helmet](https://sketchfab.com/3d-models/free-medieval-helmet-5c52e9c3fac34406a1d4e4493f3b0160) oleh Butanero, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), dikompresi ke Draco dan dirender dengan Three.js. Ilustrasi fallback dibuat dengan Gemini Nano Banana. Accordion, Tabs, dan Toast berasal dari [UI Library](https://uilibrary.dev/docs).

### Home artwork

- [Macintosh 128K](https://commons.wikimedia.org/wiki/File:Macintosh_128k_transparency.png), Grm wnr, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The original PNG is unchanged. `mac-cover.webp` is an adaptation with different colours and a shadow; it and the versions with a face on the site (a smile, and Ammar’s own drawings) are also available under CC BY-SA 3.0.
- Temporary Unsplash photographs: [desk](https://images.unsplash.com/photo-1498050108023-c5249f4df085), [arcade](https://images.unsplash.com/photo-1550745165-9bc0b252726f), [board](https://images.unsplash.com/photo-1518770660439-4636190af475). No page shows these any more.

- Former About paintings, no longer shown (public domain, Wikimedia Commons): [The Alchemist](https://commons.wikimedia.org/wiki/File:Joseph_Wright_of_Derby_The_Alchemist.jpg), [Philosopher in Meditation](https://commons.wikimedia.org/wiki/File:Rembrandt_-_The_Philosopher_in_Meditation.jpg), [The Accolade](https://commons.wikimedia.org/wiki/File:Accolade_by_Edmund_Blair_Leighton.jpg).
- ASCII hands on Contact: sampled from the hands in Michelangelo’s [The Creation of Adam](https://commons.wikimedia.org/wiki/File:Michelangelo_-_Creation_of_Adam_(cropped).jpg).
- Made for this site: the photo figures and their barred prints (from Muhammad Ammar’s own photos), the disc prints, the gold disc behind Solaire, the cutting mat, and the keyboard, floppies and books (modelled in Blender).
- Made with Gemini Nano Banana from text prompts, then cut out and coloured: Baud, Dot, Skip and Beep (`public/party`, original characters), and the clouds, the coffee, the mouse and the lake on About.
- Also made with Gemini Nano Banana for the project pages (`public/info`): the street light, label maker, stamp, magnet, highlighter, papers, receipt, washing machine, clothes, pegs and pawns. The three line drawings in `public/manual` (Home) come from the same place. The posters on Home (`public/work/*-poster.webp`) are put together from the same objects, and the other pictures in `public/work` show pages of this site. Journey uses the pawns and clothes again, next to pictures of older versions of the Home discs (`public/kept`) and Ammar’s own photo with the certificate (`public/journey`).
- The drawings on About (`print-*`, `pencil-*` and `boil-held` in `public/about`) are Muhammad Ammar’s own pencil sketches. The flat colours were added for this site; the lines are the original ones. The “Praise the Sun” photo is also Ammar’s own; the Solaire in it belongs to FromSoftware and Bandai Namco Entertainment.
- Mushoku Tensei on About: covers of the English novels, volumes 1, 6, 10, 13 and 23, from the publisher [Seven Seas Entertainment](https://sevenseasentertainment.com/series/mushoku-tensei-jobless-reincarnation-light-novel/), illustrated by Shirotaka. They are shown whole and credited on the page. The covers and characters belong to their owners and are not covered by any licence in this repository.
- Solaire of Astora (`public/about/solaire.webp`) is a cut-out of a Dark Souls screenshot from the owner’s own files. The character and the game belong to FromSoftware and Bandai Namco Entertainment; the picture is not covered by any licence in this repository.
- Knight: Kay Lousberg, [KayKit Adventurers](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0), CC0. Idle clip retained, Draco compressed.
