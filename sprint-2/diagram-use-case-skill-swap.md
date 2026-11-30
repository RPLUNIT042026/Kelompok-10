# Diagram Use Case Skill Swap

Diagram use case ini menggambarkan fungsi-fungsi yang dapat dilakukan Mahasiswa di dalam Sistem Skill Swap.

```mermaid
flowchart LR
    M[Mahasiswa]

    subgraph SKILL_SWAP["Sistem Skill Swap"]
        A([Registrasi])
        B([Login])
        C([Mengelola Profil])
        D([Mengelola Keahlian])
        E([Mencari Partner])
        F([Melihat Rekomendasi Partner])
        G([Mengajukan Pertukaran])
        H([Menerima Permintaan])
        I([Menolak Permintaan])
        J([Konfirmasi Selesai])
        K([Melihat Riwayat])
        L([Memberikan Ulasan])
    end

    M --- A
    M --- B
    M --- C
    M --- D
    M --- E
    M --- F
    M --- G
    M --- H
    M --- I
    M --- J
    M --- K
    M --- L
```

## Keterangan Use Case

- **Registrasi:** Mahasiswa membuat akun baru.
- **Login:** Mahasiswa masuk ke aplikasi menggunakan akun.
- **Mengelola Profil:** Mahasiswa melihat dan memperbarui informasi profil.
- **Mengelola Keahlian:** Mahasiswa menambahkan keahlian yang ditawarkan (*Offered*) dan keahlian yang ingin dipelajari (*Wanted*).
- **Mencari Partner:** Mahasiswa mencari pengguna berdasarkan nama atau kategori keahlian.
- **Melihat Rekomendasi Partner:** Sistem menampilkan rekomendasi berdasarkan kecocokan keahlian.
- **Mengajukan Pertukaran:** Mahasiswa mengirim permintaan pertukaran keahlian.
- **Menerima Permintaan:** Mahasiswa menyetujui permintaan pertukaran dari pengguna lain.
- **Menolak Permintaan:** Mahasiswa menolak permintaan pertukaran.
- **Konfirmasi Selesai:** Mahasiswa mengonfirmasi bahwa pertukaran keahlian telah selesai.
- **Melihat Riwayat:** Mahasiswa melihat daftar pertukaran yang pernah dilakukan.
- **Memberikan Ulasan:** Mahasiswa memberikan penilaian setelah pertukaran selesai.
