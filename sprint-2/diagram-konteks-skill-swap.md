# Diagram Konteks Skill Swap

Diagram konteks ini menggambarkan hubungan antara Mahasiswa dengan Sistem Skill Swap.

```mermaid
flowchart TB
    M[Mahasiswa]
    S((Sistem Skill Swap))

    M -->|Registrasi dan Login| S
    M -->|Mengelola Profil Mahasiswa| S
    M -->|Mengelola Keahlian Offered dan Wanted| S
    M -->|Mencari Partner Belajar| S
    M -->|Mengajukan Pertukaran Keahlian| S
    M -->|Persetujuan atau Penolakan| S
    M -->|Konfirmasi Penyelesaian| S
    M -->|Melihat Riwayat dan Ulasan| S

    S -->|Informasi Akun| M
    S -->|Informasi Profil| M
    S -->|Rekomendasi Partner| M
    S -->|Status Permintaan Pertukaran| M
    S -->|Informasi Riwayat Pertukaran| M
    S -->|Informasi Ulasan| M
```
