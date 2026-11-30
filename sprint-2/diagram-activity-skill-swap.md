# Diagram Activity Skill Swap

Diagram activity ini menggambarkan alur aktivitas mahasiswa dalam melakukan pertukaran keahlian melalui aplikasi Skill Swap.

```mermaid
flowchart TD
    A([Mulai])
    B[Mahasiswa membuka aplikasi]
    C[Login]
    D{Login berhasil?}
    E[Menampilkan pesan gagal]
    F[Masuk ke Dashboard]
    G[Mengelola profil dan keahlian]
    H[Mencari partner belajar]
    I[Sistem menampilkan hasil pencarian dan rekomendasi]
    J[Memilih partner]
    K[Mengirim permintaan pertukaran]
    L{Partner menyetujui?}
    M[Status permintaan ditolak]
    N[Melaksanakan pertukaran keahlian]
    O[Kedua mahasiswa melakukan konfirmasi selesai]
    P{Kedua pihak sudah konfirmasi?}
    Q[Menyimpan riwayat pertukaran]
    R[Memberikan ulasan]
    S([Selesai])

    A --> B --> C --> D
    D -- Tidak --> E --> C
    D -- Ya --> F --> G --> H --> I --> J --> K --> L
    L -- Tidak --> M --> H
    L -- Ya --> N --> O --> P
    P -- Belum --> O
    P -- Sudah --> Q --> R --> S
```

## Penjelasan

1. **Mulai:** Mahasiswa membuka aplikasi Skill Swap.
2. **Login:** Mahasiswa memasukkan data akun untuk masuk ke sistem.
3. **Validasi login:** Sistem memeriksa data akun. Jika gagal, mahasiswa diminta mencoba kembali.
4. **Dashboard:** Jika login berhasil, sistem menampilkan halaman utama.
5. **Mengelola profil dan keahlian:** Mahasiswa mengatur informasi profil serta keahlian yang ditawarkan (*Offered*) dan ingin dipelajari (*Wanted*).
6. **Mencari partner:** Mahasiswa mencari partner belajar sesuai keahlian yang dibutuhkan.
7. **Rekomendasi:** Sistem menampilkan hasil pencarian dan rekomendasi partner.
8. **Mengajukan pertukaran:** Mahasiswa memilih partner dan mengirim permintaan pertukaran keahlian.
9. **Persetujuan:** Partner menyetujui atau menolak permintaan. Jika ditolak, mahasiswa dapat mencari partner lain.
10. **Pelaksanaan:** Jika disetujui, kedua mahasiswa melaksanakan pertukaran keahlian.
11. **Konfirmasi:** Kedua pihak mengonfirmasi bahwa pertukaran telah selesai.
12. **Riwayat dan ulasan:** Sistem menyimpan riwayat pertukaran, kemudian mahasiswa dapat memberikan ulasan.
13. **Selesai:** Proses pertukaran keahlian berakhir.
