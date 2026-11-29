# Diagram Deployment Skill Swap

Diagram deployment ini menggambarkan arsitektur penempatan komponen perangkat lunak aplikasi **Skill Swap** beserta alur komunikasi antar-node pada sisi pengguna (*client*), server aplikasi (*application server*), dan server basis data (*database server*).

```mermaid
flowchart TB
    subgraph Client["Perangkat Mahasiswa (Client)"]
        U["Web Browser"]
        FE["Frontend Web App<br/>React.js"]
        U <-->|"Render UI & Interaksi"| FE
    end

    subgraph Server["Application Server"]
        BE["Backend REST API<br/>Node.js + Express"]
        AUTH["JWT Middleware<br/>(Autentikasi & Otorisasi)"]
        BE <-->|"Generate & Validasi Token"| AUTH
    end

    subgraph Database["Database Server"]
        DB[("Database Server<br/>MySQL")]
    end

    FE <-->|"HTTPS / REST API (JSON + Bearer Token)"| BE
    BE <-->|"TCP/IP (SQL Query & Result)"| DB
```

## Penjelasan Komponen

1. **Perangkat Mahasiswa (*Client*):** Perangkat laptop atau ponsel yang digunakan mahasiswa untuk mengakses aplikasi Skill Swap melalui *web browser*.
2. **Frontend Web App (`React.js`):** Berjalan di sisi peramban (*client-side*) untuk menampilkan antarmuka pengguna, mengelola *state* aplikasi, serta mengirimkan permintaan data ke server melalui REST API.
3. **Backend REST API (`Node.js + Express`):** Berjalan di sisi server aplikasi untuk menangani logika bisnis utama, termasuk manajemen akun, pengelolaan daftar keahlian (*Offered* & *Wanted*), algoritma *Bidirectional Skill Matching*, serta transaksi pertukaran keahlian.
4. **JWT Middleware (*JSON Web Token*):** Komponen keamanan internal di dalam server Express yang bertugas membuat token saat pengguna berhasil login dan memvalidasi *Bearer Token* pada setiap permintaan API yang membutuhkan hak akses.
5. **Database Server (`MySQL`):** Menyimpan seluruh data persisten aplikasi secara terstruktur, meliputi tabel pengguna, profil, daftar keahlian, pengajuan pertukaran, riwayat sesi, serta rating dan ulasan.

## Catatan Lingkungan Deployment

* **Tahap Pengembangan (*Development*):** Aplikasi dijalankan secara lokal menggunakan server pengembangan Node.js, React dev server, dan layanan database MySQL.
* **Tahap Produksi (*Production*):** Konfigurasi layanan *cloud hosting* (seperti Vercel/Netlify untuk Frontend dan VPS/Railway/Render untuk Backend serta MySQL) akan ditentukan pada tahap *deployment* akhir.