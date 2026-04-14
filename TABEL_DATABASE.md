# Struktur Tabel Database (Data Dictionary) - RS Efarina

Berikut ini adalah representasi skema database dalam bentuk Tabel. Setiap tabel merujuk pada `Model` di ORM Prisma. Semua tabel otomatis mencatat kapan entitas terbuat dan diubah menggunakan field `createdAt` dan `updatedAt`.

### 1. Tabel **User** (Autentikasi & Akun Pegawai)
| Nama Field | Tipe Data | Atribut Tambahan | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (UUID) | ID unik setiap akun pengguna. |
| `email` | String | Unique | Alamat email yang digunakan untuk login. |
| `password` | String | - | *Password* pengguna. |
| `name` | String | - | Nama lengkap dari pemilik akun. |
| `role` | String | - | Jabatan kunci (admin, sdm, keuangan). |

### 2. Tabel **Karyawan** (Data Master Administratif)
| Nama Field | Tipe Data | Atribut Tambahan | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (UUID) | ID rekaman data dari database. |
| `employeeId` | String | Unique | Kode Karyawan eksternal (Misal: EMP-001). |
| `name` | String | - | Nama Karyawan. |
| `role` | String | - | Profesi/Jabatan (Cth: Dokter Gigi). |
| `dept` | String | Default Default: "Umum" | Bagian/Instalasi Karyawan bekerja. |
| `status` | String | Default: "Aktif" | Status karyawan saat ini. |

### 3. Tabel **Presensi** (Kehadiran Harian)
| Nama Field | Tipe Data | Atribut Tambahan | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (UUID) | Rekam absensi unik. |
| `date` | String | - | Tanggal absensi masuk. |
| `name` | String | - | Nama karyawan terkait. |
| `timeIn` | String | - | Jam masuk (Cth: 08:00 AM). |
| `timeOut` | String | - | Jam keluar kantor. |
| `status` | String | - | Keterangan (Hadir, Izin, Sakit). |

### 4. Tabel **Cuti** (Pengajuan Izin / Libur)
| Nama Field | Tipe Data | Atribut Tambahan | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (UUID) | ID Internal Cuti. |
| `leaveId` | String | Unique | Nomor Pengajuan Cuti (Cth: LV-001). |
| `name` | String | - | Nama pemohon cuti. |
| `startDate` | String | - | Tanggal mulai cuti. |
| `endDate` | String | - | Tanggal akhir cuti. |
| `type` | String | - | Jenis (Tahunan, Sakit, Pernikahan, dll). |
| `status` | String | Default: "Menunggu" | Persetujuan manajer (Menunggu, Disetujui, Ditolak). |
| `reason` | String | - | Keterangan / Alasan pengajuan. |

### 5. Tabel **Penggajian** (Rekapitulasi Keuangan)
| Nama Field | Tipe Data | Atribut Tambahan | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (UUID) | Record penggajian. |
| `slipId` | String | Unique | Nomor Indeks Laporan Gaji (Cth: SLP-001) |
| `name` | String | - | Nama karyawan. |
| `role` | String | - | Profesi spesifik. |
| `gajiPokok` | Float | - | Hitungan Gaji Dasar. |
| `tunjanganJabatan` | Float | - | Nominal tambahan per jabatan. |
| `insentifMedis` | Float | - | Komisi khusus medis. |
| `potonganBPJS` | Float | - | Standar potongan wajib BPJS. |
| `pajak` | Float | - | Potongan regulasi PPh/pajak. |
| `status` | String | Default: "Pending" | Keterangan pencairan dana. |

### 6. Tabel **Laporan** (Arsip Cetak Dokumen)
| Nama Field | Tipe Data | Atribut Tambahan | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | String | Primary Key (UUID) | ID Internal File Laporan. |
| `slipId` | String | Unique | Referensi Laporan (Cth: REP-01). |
| `title` | String | - | Judul cetak dokumen. |
| `type` | String | - | Mode Laporan ("Keuangan", "Evaluasi", dll) |
| `date` | String | - | Range tanggal perekapan dokumen. |
