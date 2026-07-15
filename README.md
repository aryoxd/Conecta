# Conecta (Web Application)

Aplikasi Web **PJAR (Pemrograman Jaringan)** adalah proyek tugas akhir yang dirancang dengan fokus pada interaksi jaringan, pengelolaan API, dan multimedia streaming. Aplikasi ini mengadopsi arsitektur *Client-Server* modern menggunakan React (Frontend) dan Node.js (Backend) dengan antarmuka bergaya *Cyber Obsidian & Emerald Mint* yang premium, modern, serta sepenuhnya responsif.

---

## ✨ Fitur Utama

### 1. Autentikasi Email & OTP (Nodemailer)
- **Registrasi & Verifikasi:** Pendaftaran akun baru mewajibkan verifikasi kode OTP (6 digit) yang dikirimkan secara *real-time* ke email pendaftar.
- **Sistem Keamanan:** Menggunakan `bcrypt` untuk enkripsi password dan `JSON Web Token (JWT)` untuk manajemen sesi (*session*) yang aman.
- **Email Template:** Mengirimkan email berformat HTML interaktif kepada pengguna menggunakan layanan SMTP Gmail.

### 2. Media Streaming & Manajemen File
- **Upload File:** Mengunggah dan menyimpan file lokal dengan pembatasan (*multipart/form-data* via `multer`).
- **HTTP Video Streaming (Range Requests):** Alih-alih mengunduh video sepenuhnya, server mendukung *Partial Content* (HTTP 206) sehingga video dapat langsung di-*stream* dan di-seek pada browser secara instan.
- **Smart Preview & Lightbox:** Menampilkan *thumbnail* video/gambar secara otomatis. Gambar dapat dibuka secara penuh menggunakan fitur *Modal Lightbox* *built-in* tanpa berpindah halaman.

### 3. Website HTTP Checker (Network Ping)
- Modul interaktif yang mensimulasikan *HTTP Request* ke server eksternal.
- Pengguna dapat memasukkan URL apapun (contoh: `google.com`), dan sistem akan mengembalikan **HTTP Status Code** (seperti `200 OK` atau `404 Not Found`) beserta **Network Latency (Ping)** dalam satuan milidetik (ms).

### 4. Database Clean-up & Sync Tools
- Sistem dilengkapi dengan *script* pemeliharaan tingkat lanjut (`clean-files.js`) untuk mendeteksi *orphan files* dan melakukan sinkronisasi dua arah antara file fisik di disk dan *records* di dalam database SQLite.

### 5. Client-Side Routing & Responsivitas Seluler
- **Proteksi Akses URL:** Menggunakan routing `/login` dan `/dashboard` kustom. Pengguna yang belum login otomatis dialihkan dari dasbor ke `/login`. Pengguna yang sudah login akan diarahkan langsung ke `/dashboard`.
- **Desain Ramah Seluler (Responsive):** Tata letak grid dasbor melipat dinamis pada lebar layar di bawah `1024px`, baris kartu berkas bertumpuk vertikal di bawah `560px`, serta input kolom pengecek HTTP akan tersusun berbaris ke bawah di bawah `480px`.
- **Mencegah Kerusakan Layout:** Seluruh nama/email pengguna yang panjang otomatis dibatasi pembungkusannya menggunakan `word-break: break-all` pada bagian header.

---

## 🛠️ Teknologi yang Digunakan

**Frontend:**
- [React.js](https://reactjs.org/) (dengan bundler [Vite](https://vitejs.dev/))
- [React Router DOM v7](https://reactrouter.com/) (Manajemen Rute URL Halaman)
- Vanilla CSS (Desain *Cyber Obsidian & Emerald Mint* Kustom)
- Axios (HTTP Client)
- React Icons (Ikonografi UI)
- Plus Jakarta Sans (Google Fonts)

**Backend:**
- [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- [SQLite3](https://www.sqlite.org/) (Database Relasional Ringan)
- Nodemailer (Pengiriman Email SMTP)
- Multer (File Upload Handling)
- JSON Web Token (JWT) & Bcrypt

---

## 🚀 Cara Instalasi & Menjalankan

### Persyaratan Sistem
Pastikan Anda sudah menginstal **Node.js** (versi 18+) di komputer Anda.

### 1. Konfigurasi Backend
Buka terminal baru, arahkan ke folder `backend`, lalu jalankan server:
```bash
cd backend
npm install
node server.js
```
*(Backend akan berjalan di port `http://localhost:5000`)*

**Catatan Konfigurasi Email (.env):**
Untuk menjalankan fitur OTP, pastikan terdapat file `.env` di dalam folder `backend` yang berisi:
```env
EMAIL_USER=email_anda@gmail.com
EMAIL_PASS=16_huruf_app_password_gmail_anda
```

### 2. Konfigurasi Frontend
Buka terminal baru lainnya, arahkan ke folder `frontend`, lalu jalankan React UI:
```bash
cd frontend
npm install
npm run dev
```
*(Aplikasi web dapat diakses di `http://localhost:5173` melalui browser Anda)*

---

## 📂 Struktur Direktori Utama

```text
📁 Conecta/
├── 📁 backend/                  # Server-side API & Database
│   ├── 📁 routes/               # Logika API (auth, files, stream)
│   ├── 📁 uploads/              # Penyimpanan fisik file yang diunggah
│   ├── pjar.db                  # Database SQLite (Otomatis terbuat)
│   ├── server.js                # Entry point server Express
│   ├── list-users.js            # Script utility: Cek user terdaftar
│   ├── delete-user.js           # Script utility: Hapus user
│   └── clean-files.js           # Script utility: Sinkronisasi file & DB
│
└── 📁 frontend/                 # Client-side User Interface
    ├── 📁 src/
    │   ├── 📁 components/       # Komponen React (Dashboard, Auth, VideoPlayer)
    │   ├── api.js               # Konfigurasi interseptor Axios
    │   ├── App.jsx              # Routing & Proteksi Sesi Halaman
    │   ├── main.jsx             # Entry point React (BrowserRouter Provider)
    │   └── index.css            # Desain Cyber Obsidian, Animasi, & Kueri Media Responsif
    └── package.json
```

---

## 📝 Referensi API Endpoints (Backend)

| Method | Endpoint | Fungsi |
|--------|----------|---------|
| `POST` | `/api/auth/register` | Mendaftar akun baru dan mengirimkan OTP |
| `POST` | `/api/auth/verify` | Memvalidasi OTP |
| `POST` | `/api/auth/login` | Autentikasi JWT |
| `GET`  | `/api/files` | Mengambil seluruh metadata file dari DB |
| `POST` | `/api/upload` | Mengunggah file baru (Membutuhkan Auth Token) |
| `GET`  | `/api/stream/:id` | Streaming file/video (Mendukung Range Header) |
| `POST` | `/api/network/check`| Melakukan *ping* HTTP ke alamat website luar |