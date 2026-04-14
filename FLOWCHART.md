# Flowchart Alur Kerja RS Efarina

Dokumen ini berisi flowchart alur kerja utama aplikasi dari sisi pengguna, mulai dari otentikasi hingga pengaksesan berbagai modul berdasarkan peran (Role). Anda dapat melihat diagram ini melalui *preview* Markdown di VS Code maupun di GitHub.

```mermaid
graph TD
    A([Start : Karyawan / Staff Membuka Aplikasi]) --> B[Halaman Login]
    B --> C{Autentikasi & Cek Role Cookies}
    
    C -- Role: SDM --> D[Dashboard SDM]
    C -- Role: Keuangan --> E[Dashboard Keuangan]
    C -- Role: Admin --> F[Dashboard Super Admin]
    C -- Tidak Valid --> B

    %% Alur Modul SDM
    D --> D1(Manajemen Data Karyawan)
    D --> D2(Validasi & Rekap Presensi)
    D --> D3(Penyetujuan Cuti)

    %% Alur Modul Keuangan
    E --> E1(Manajemen Kalkulasi Gaji)
    E --> E2(Manajemen Pajak & Potongan)

    %% Alur Super Admin (Bisa Semua)
    F --> D1
    F --> D2
    F --> D3
    F --> E1
    F --> E2
    
    %% Alur Pelaporan
    D1 --> R1(Generate Laporan Administrasi)
    D2 --> R2(Generate Laporan Kehadiran)
    D3 --> R3(Generate Laporan Evaluasi)
    E1 --> R4(Generate Laporan Keuangan)

    R1 --> Z([Cetak PDF / Selesai])
    R2 --> Z
    R3 --> Z
    R4 --> Z
```

### Penjelasan Flowchart:
1. **Otentikasi**: Saat pengguna membuka aplikasi, sistem akan memvalidasi role berdasarkan kredensial (Admin, Manajer SDM, Direktur Keuangan).
2. **Distribus Akses**: Hak pengguna otomatis terpecah. Area keuangan difokuskan pada penggajian, sedangkan SDM ke administrasi (kehadiran, karyawan baru).
3. **Penyatuan di Laporan**: Semua hasil dari tiap divisi ini nanti bisa digabungkan, dicetak menjadi PDF pada Modul Pelaporan, dan disimpan sebagai `slipId` maupun riwayat log rumah sakit historikal.
