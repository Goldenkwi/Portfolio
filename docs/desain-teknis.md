# PSD-001 dan diagram — MarCoding

Acuan: **SRS Personal Portfolio Website v1.0, 22 Desember 2026**. Dokumen ini mencatat desain implementasi; aturan bisnis tetap mengikuti SRS.

## Project Scope Document

| Area | Ruang lingkup |
| --- | --- |
| Publik | Home dengan cakram WebGL yang mengorbit di samping jendela tiap proyek dan foto berkedalaman, About, Projects dengan studi kasus berbasis slug yang dibuka infografis khusus per proyek (463 Applicants memakai kanvas 2D dengan 463 bidak dan tabel datanya), Journey gabungan yang dibuka satu meja pindai (WebGL): tiap barang di atasnya menuju satu cerita, urut waktu, bersama Experience dan Certification dari Admin, Contact berbasis tautan. Setiap adegan WebGL dan kanvas punya pembuka selama memuat (lampu pemindai di Journey, pemindai foto, Mac yang menyala, cakram yang dibagikan ke orbit, bidak yang masuk; aturannya di `src/features/portfolio/opening.ts`), empat demo di satu halaman Playground (nonaktif sementara) |
| Admin | Login satu GitHub ID numerik, ringkasan jumlah aktual, daftar/filter status, detail, tambah, edit, ubah status dan hapus permanen Project, Experience, Certification |
| Infrastruktur | Satu Next.js fullstack, Tailwind, PostgreSQL lokal, media persisten lokal via route handler, Three.js dan Draco yang di-host sendiri |
| Batas | Tanpa akun publik, form kontak, inbox, modul Skills, pengelolaan profil, bulk action, pencarian, pagination, webhook Midtrans, database transaksi demo, atau backend terpisah |

## DFD Level 0

```mermaid
flowchart LR
    V[Visitor] <-->|Halaman, konten Published, dan demo| P((Portfolio Next.js))
    A[Admin] <-->|Login, ringkasan, CRUD, dan status| P
    P <-->|OAuth| O[GitHub dan Google]
    P <-->|Token checkout dan Snap Sandbox| M[Midtrans Sandbox]
```

## DFD Level 1

```mermaid
flowchart LR
    V[Visitor] <-->|Konten| P1((1.0 Public Website))
    A[Admin] <-->|Login dan logout| P2((2.0 Auth Admin))
    A <-->|CRUD dan hitungan| P3((3.0 Admin Dashboard))
    V <-->|OAuth, pembayaran, dan viewer| P4((4.0 Tech Playground))
    P1 <-->|Data Published| D1[(D1 PostgreSQL)]
    P1 <-->|Gambar Published| D2[(D2 File lokal)]
    P3 <-->|Konten dan antrean cleanup| D1
    P3 <-->|Tambah, ganti, hapus gambar| D2
    P2 <-->|OAuth Admin| G[GitHub]
    P2 <-->|ADMIN_GITHUB_ID dan cookie admin| D4[(D4 Konfigurasi dan sesi admin)]
    P3 -->|Periksa sesi| D4
    P4 <-->|OAuth demo| G
    P4 <-->|OAuth demo| GO[Google]
    P4 <-->|Token dan callback Snap| MT[Midtrans Sandbox]
    P4 <-->|Nominal dan status| D5[(D5 sessionStorage browser)]
    P4 <-->|Status login demo| D3[(D3 Cookie demo terpisah)]
```

## Activity Diagram

```mermaid
flowchart TD
    A[1. Admin login GitHub] --> B[Callback Admin: validasi state dan PKCE]
    B --> C{GitHub ID numerik sama?}
    C -- Tidak --> D[Tolak akses]
    C -- Ya --> E[Buat sesi Admin maksimal 24 jam]
    E --> F[2. Buat atau edit konten]
    F --> G[Validasi nama dan gambar. Experience: deskripsi dan event_date. Certification: deskripsi dan issued_date.]
    G --> H[Upload: JPG / PNG / WEBP, MIME dan ukuran ≤ 2 MB; URL: HTTPS]
    H --> I[3. Simpan atau ubah status]
    I --> J{Project akan Published?}
    J -- Ya --> K[Wajib deskripsi, min. satu tech stack, dan Live Demo URL]
    J -- Tidak --> L[Simpan ke PostgreSQL]
    K --> L
    L --> M[Bersihkan file lokal lama jika gambar diganti; kirim toast]
    E --> N[Permanent Delete dari detail]
    N --> O{Dikonfirmasi?}
    O -- Ya --> P[Hapus record dan bersihkan file lokal; kirim toast]
    O -- Tidak --> Q[Kembali ke detail]
    G -. Tidak valid .-> R[Tampilkan kesalahan dan toast]
    H -. Tidak valid .-> R
    K -. Tidak valid .-> R
```

```mermaid
flowchart TD
    A[4. Visitor memilih Google atau GitHub demo] --> B[Callback, state PKCE, dan cookie khusus provider]
    B --> C{Berhasil?}
    C -- Ya --> D[Sesi demo maksimal 24 jam tanpa menampilkan profil]
    C -- Tidak --> E[Tampilkan error hanya pada demo terkait]
    D --> F[Logout menghapus cookie demo terkait]
    G[5. Visitor memasukkan nominal] --> H[Client dan server: bilangan bulat Rp 10.000–10.000.000]
    H --> I{Dalam batas rate limit IP?}
    I -- Ya --> J[Buat token Sandbox dan buka Snap]
    I -- Tidak --> K[Tampilkan error pada demo Midtrans]
    H -. Nominal salah .-> K
    J --> L[onSuccess / onPending / onError / onClose]
    L --> M[Simpan status dan nominal pada sessionStorage]
```

## Sitemap dan Use Case

| Aktor | Rute | Use case |
| --- | --- | --- |
| Visitor | `/`, `/about`, `/contact` | Mengenal developer dan membuka kanal kontak |
| Visitor | `/projects`, `/projects/[slug]` | Lihat daftar proyek, studi kasus, dan Live Demo |
| Visitor | `/journey` | Pindai barang di halaman pembuka, baca ceritanya urut waktu, dan buka studi kasus tiap proyek |
| Visitor | `/playground` (nonaktif sementara, folder `_playground`) | Google OAuth, GitHub OAuth, Midtrans Sandbox, dan viewer Three.js |
| Admin | `/admin/login`, `/admin` | Login/logout dan lihat hitungan per status |
| Admin | `/admin/projects`, `/admin/experiences`, `/admin/certifications` | Lihat daftar; filter berdasarkan status; buka detail; buat/edit; ubah status; konfirmasi penghapusan permanen |

## ERD

```mermaid
erDiagram
    PORTFOLIO_CONTENT {
        uuid id PK
        text kind "projects / experiences / certifications"
        text status "draft / published / archived"
        text name
        text slug UK
        text description
        text-array tech_stack
        text live_demo_url
        date event_date
        date issued_date
        text image_url
        text image_file UK
        timestamptz created_at
    }
    MEDIA_CLEANUP {
        text filename PK
    }
```

`media_cleanup` adalah antrean penghapusan; entri file harus tetap ada setelah record dihapus, sehingga tidak menggunakan foreign key. Tidak ada tabel akun Admin atau transaksi Midtrans.

## Keputusan teknis dan validasi lanjutan

- Contact dimulai dengan GitHub; nama Journey dipertahankan. Pesan kegagalan muncul per demo tanpa badge status global.
- Admin dan demo memakai dua GitHub OAuth App, satu Google OAuth Web Client, dan sesi bertanda tangan dengan audience terpisah. Cookie HttpOnly dan SameSite=Lax; Secure pada HTTPS. OAuth menggunakan state dan PKCE.
- Project memakai slug stabil setelah pembuatan dan `tech_stack` bertipe `text[]`. Existing URL gambar dan Live Demo harus HTTPS. Rasio gambar rekomendasi 16:10 untuk Project; gambar sertifikat tampil utuh di Journey.
- Midtrans: maksimal lima permintaan per menit per IP per proses, dengan IP dari proxy tepercaya pada produksi. Riwayat bersifat per tab dan berakhir bersama sesi tab tanpa tombol reset.
- Verifikasi akhir dengan akun OAuth yang terdaftar, kredensial Midtrans Sandbox, dan perangkat mobile fisik. Target awal pengujian: LCP ≤ 2,5 s dan viewer ≥ 30 FPS pada ponsel target; angka ini belum merupakan hasil ukur. Uji Chromium, Firefox, Safari, dan fallback WebGL sebelum menetapkan versi minimum produksi.
