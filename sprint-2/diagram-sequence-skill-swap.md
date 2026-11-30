# Diagram Sequence Skill Swap

Diagram sequence ini menunjukkan urutan komunikasi ketika mahasiswa mencari partner dan mengajukan pertukaran keahlian.

```mermaid
sequenceDiagram
    actor M as Mahasiswa
    participant UI as React Web
    participant API as Node.js Server
    participant DB as MySQL

    M->>UI: Login
    UI->>API: Mengirim data login
    API->>DB: Memeriksa akun
    DB-->>API: Data akun
    API-->>UI: Hasil autentikasi
    UI-->>M: Menampilkan Dashboard

    M->>UI: Mencari partner
    UI->>API: Mengirim kata kunci pencarian
    API->>DB: Mencari data keahlian
    DB-->>API: Data mahasiswa dan keahlian
    API-->>UI: Hasil pencarian dan rekomendasi
    UI-->>M: Menampilkan daftar partner

    M->>UI: Mengajukan pertukaran
    UI->>API: Mengirim permintaan pertukaran
    API->>DB: Menyimpan permintaan
    DB-->>API: Konfirmasi penyimpanan
    API-->>UI: Status permintaan berhasil dikirim
    UI-->>M: Menampilkan status permintaan
```

## Penjelasan

1. Mahasiswa login melalui halaman React Web.
2. React Web mengirim data login ke Node.js Server.
3. Server memeriksa akun ke MySQL dan mengirimkan hasil autentikasi.
4. Mahasiswa mencari partner berdasarkan keahlian.
5. Server mengambil data mahasiswa dan keahlian dari MySQL.
6. Sistem menampilkan hasil pencarian dan rekomendasi.
7. Mahasiswa mengajukan pertukaran, lalu server menyimpan permintaan ke database.
8. Sistem menampilkan status bahwa permintaan telah dikirim.
