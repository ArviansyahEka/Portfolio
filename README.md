# Arviansyah Eka Pasyutra Kaerumantana — Editorial Portfolio

Website portofolio personal bergaya **dark literary editorial** yang terinspirasi dari [raflymaulana.com](https://raflymaulana.com/), dibangun menggunakan **Node.js** tanpa ketergantungan *package* eksternal yang berat, dan diisi penuh menggunakan data CV resmi **Arviansyah Eka Pasyutra Kaerumantana**.

---

## Fitur Utama

- **Estetika Dark Editorial (`#1c1c1f` + Tipografi `Lora`)** — Tata letak editorial bersih, *film-grain noise overlay*, serta animasi masuk bertahap (*staggered cubic-bezier entrance*).
- **Interactive `NeuralCanvas`** — Simulasi kanvas HTML5 interaktif pada halaman utama yang menampilkan neuron bercabang organik dengan impuls sinaptik bercahaya dan respons halus terhadap pergerakan kursor.
- **Dukungan Dwibahasa (`EN` · `ID`)** — Bahasa Inggris sebagai tampilan editorial utama (selaras dengan referensi) dan pengalih instan ke Bahasa Indonesia (`?lang=id` + penyimpanan *cookie*).
- **Mesin Blog Berbasis Markdown (`content/blog/*.md`)** — Mendukung *frontmatter*, filter topik interaktif (`/blog`), penyalinan konten Markdown mentah (*Copy content*), rute `.md` asli (`/blog/:slug.md`), estimasi waktu baca, dan *heading permalink anchor* (`#`).
- **Node.js SSR + REST API** — Menyediakan `/api/portfolio`, `/api/posts`, `/health`, serta formulir kolaborasi `POST /api/contact` yang menyimpan pesan masuk ke `data/inquiries.json`.
- **Static Site Exporter** — Dapat dijalankan sebagai server Node.js aktif maupun diekspor ke HTML statis (`npm run build:static`) untuk GitHub Pages / Vercel / Cloudflare Pages.

---

## Cara Menjalankan Proyek

Pastikan **Node.js v18+** (disarankan Node.js v20/v22 LTS) sudah terpasang di sistem Anda.
> Apabila `node` belum terpasang di Windows, Anda dapat memasangnya dengan cepat melalui PowerShell:
> ```powershell
> winget install OpenJS.NodeJS.LTS
> ```
> *(Tutup dan buka kembali terminal setelah instalasi selesai.)*

1. **Jalankan mode pengembangan (otomatis *hot-reload* dengan `node --watch`):**
   ```bash
   npm run dev
   ```
2. **Atau jalankan server produksi:**
   ```bash
   npm start
   ```
3. Buka browser di **`http://localhost:3000`**.

4. **(Opsional) Ekspor ke situs statis (`./dist`):**
   ```bash
   npm run build:static
   ```

---

## Struktur Direktori

```text
Portfolio/
├── package.json              # Konfigurasi proyek & skrip Node.js
├── content/
│   └── blog/                 # Artikel blog dalam format Markdown (.md)
├── data/
│   └── inquiries.json        # Penyimpanan pesan dari formulir kolaborasi
├── public/
│   ├── css/style.css         # Token warna, tipografi Lora, layout & animasi
│   ├── js/neural-canvas.js   # Simulasi neuron bercabang interaktif
│   ├── js/main.js            # Filter topik blog, salin Markdown & form kontak
│   └── images/               # Favicon & ilustrasi SVG proyek
├── scripts/
│   └── export-static.js      # Generator HTML statis ke folder dist/
└── src/
    ├── server.js             # HTTP server Node.js, router SSR & endpoint API
    ├── data/portfolio.js     # Seluruh data profil, proyek, pengalaman & kredensial
    ├── lib/markdown.js       # Parser Markdown & frontmatter
    ├── lib/blog.js           # Loader koleksi artikel blog
    └── views/
        ├── layout.js         # Kerangka HTML5, SEO meta, font & grain overlay
        └── pages.js          # Template SSR untuk seluruh halaman
```

---

## Kustomisasi Konten

- **Ubah biodata, proyek, pengalaman kerja, atau keahlian**: Edit [`src/data/portfolio.js`](./src/data/portfolio.js).
- **Tambah tulisan blog baru**: Buat file `.md` baru di dalam [`content/blog/`](./content/blog/) lengkap dengan *frontmatter* `title`, `date`, `displayDate`, `excerpt`, dan `tags`.
