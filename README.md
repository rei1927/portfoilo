# Nikola Radeski - Portfolio Website (Local)

Website portofolio lokal untuk Nikola Radeski.

## Cara Menjalankan

### Prasyarat
- **Node.js** (versi 14 atau lebih baru)

### Langkah
1. Buka Terminal
2. Masuk ke folder ini:
   ```bash
   cd nikolaradeski-web
   ```
3. Jalankan server:
   ```bash
   node server.js
   ```
4. Buka browser dan kunjungi: **http://localhost:8080**

### Halaman
- **Homepage**: http://localhost:8080/
- **Portfolio**: http://localhost:8080/portfolio

## Struktur Folder
```
nikolaradeski-web/
├── index.html          # Halaman utama
├── portfolio/
│   └── index.html      # Halaman portfolio
├── server.js           # Server Node.js (port 8080)
├── wp-content/         # Aset (CSS, JS, gambar, video)
├── wp-includes/        # Library JS
├── _external/          # Resource eksternal
├── author/             # Halaman author
├── wp-admin/           # WP admin endpoint
├── manifest.json       # PWA manifest
├── sw.js               # Service worker
├── sitemap.xml         # Sitemap
└── README.md           # File ini
```
