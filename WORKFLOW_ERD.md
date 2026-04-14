# Workflow & Entity Relationship Diagram (ERD) - RS Efarina

Dokumen ini menjelaskan alur kerja (workflow) dari aplikasi Manajemen Sistem Informasi RS Efarina beserta struktur database-nya (ERD).

## 1. Alur Kerja (Workflow) Sistem RS Efarina

Aplikasi ini menggunakan sistem **Role-Based Access Control (RBAC)** di mana fitur yang dapat diakses bergantung pada peran (role) pengguna yang login.

### A. Autentikasi dan Otorisasi (Login & Role)
- **User / Staff** memulai dengan melakukan login ke sistem.
- Sistem mengecek *cookies* yang menyimpan token/role.
- Dashboard akan menyesuaikan tampilannya berdasarkan 3 Role utama:
  1. **Admin Pusat**: Memiliki akses ke *semua sistem*.
  2. **Manajer SDM**: Mengelola data administratif karyawan, memantau kehadiran (presensi), dan menyetujui pengajuan cuti.
  3. **Direktur Keuangan**: Hanya berfokus pada manajemen penggajian dan pencetakan laporan terkait pengeluaran finansial.

### B. Modul Operasional (Sesuai Role)
1. **Manajemen Karyawan (SDM / Admin)**
   - Mendata karyawan baru, menetapkan ID Karyawan (`employeeId`), Role (Jabatan), Departemen/Instalasi, dan Status Aktif.
2. **Manajemen Presensi (SDM / Admin)**
   - Mencatat waktu kehadiran (`timeIn`, `timeOut`) harian karyawan beserta status (Hadir, Izin, Sakit, Alpa).
3. **Pengajuan Cuti (SDM / Admin)**
   - Karyawan dapat mengajukan izin/cuti dalam rentang tanggal tertentu, yang kemudian statusnya bisa berupa "Menunggu", "Disetujui", atau "Ditolak".
4. **Sistem Penggajian (Keuangan)**
   - Divisi Keuangan menghitung rekap gaji berdasarkan Karyawan Aktif.
   - Perhitungan Gaji Bersih (THP) = `Gaji Pokok + Tunjangan Jabatan + Insentif Medis - Potongan BPJS - Pajak`.
5. **Manajemen Laporan**
   - Laporan PDF/Cetak dapat di- *generate* berdasarkan modul tertentu:
     - Laporan Administrasi (Data Karyawan)
     - Laporan Kehadiran (Data Presensi)
     - Laporan Evaluasi Kinerja (Data Cuti)
     - Laporan Keuangan (Rekap Penggajian)

---

## 2. Entity Relationship Diagram (ERD)

Di bawah ini adalah diagram relasi antarentitas (berdasarkan prisma schema). Walaupun dalam struktur database beberapa tabel sifatnya *flat* (tidak ada constraints *foreign key* yang sangat kaku/ketat), namun secara logis entitas tersebut saling berhubungan melalui field seperti nama (`name`), jabatan (`role`), atau ID Laporan.

```mermaid
erDiagram
    USER {
        String id PK
        String email UK
        String password
        String name
        String role
        DateTime createdAt
        DateTime updatedAt
    }

    KARYAWAN {
        String id PK
        String employeeId UK
        String name
        String role
        String dept
        String status
        DateTime createdAt
        DateTime updatedAt
    }

    PENGGAJIAN {
        String id PK
        String slipId UK
        String name
        String role
        Float gajiPokok
        Float tunjanganJabatan
        Float insentifMedis
        Float potonganBPJS
        Float pajak
        String status
        DateTime createdAt
        DateTime updatedAt
    }

    CUTI {
        String id PK
        String leaveId UK
        String name
        String startDate
        String endDate
        String type
        String status
        String reason
        DateTime createdAt
        DateTime updatedAt
    }

    PRESENSI {
        String id PK
        String date
        String name
        String timeIn
        String timeOut
        String status
        DateTime createdAt
        DateTime updatedAt
    }

    LAPORAN {
        String id PK
        String slipId UK
        String title
        String type
        String date
        DateTime createdAt
        DateTime updatedAt
    }

    %% Relasi Logis
    KARYAWAN ||--o{ PRESENSI : "mencatat kehadiran"
    KARYAWAN ||--o{ CUTI : "mengajukan cuti"
    KARYAWAN ||--o{ PENGGAJIAN : "menerima gaji"
    PENGGAJIAN ||--o{ LAPORAN : "terekap dalam laporan keuangan"
    PRESENSI ||--o{ LAPORAN : "terekap dalam laporan kehadiran"
```

### Keterangan ERD:
- `UK` = Unique Key
- `PK` = Primary Key
- Relasi garis (`||--o{`) menandakan relasi logis atau konseptual *One-to-Many* (1 karyawan bisa memiliki banyak presensi, cuti, atau riwayat penggajian). 
