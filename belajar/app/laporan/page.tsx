'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import styles from '../page.module.css';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getLaporan, createLaporan, deleteLaporan, getLaporanPDFData } from '../actions/laporan';

type Laporan = { dbId?: string; id: string; title: string; type: string; date: string };

function LaporanContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const q = (searchParams.get('q') || '').toLowerCase();

  const [data, setData] = useState<Laporan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Laporan>({ id: '', title: '', type: 'Kehadiran', date: '' });
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    async function fetchDb() {
      const dbLaporan = await getLaporan();
      setData(dbLaporan.map((r: any) => ({
        dbId: r.id,
        id: r.slipId,
        title: r.title,
        type: r.type,
        date: r.date
      })));
      setIsLoading(false);
    }
    fetchDb();
  }, []);

  const filtered = data.filter(r => 
    r.title.toLowerCase().includes(q) || r.type.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)
  );

  const handleDownload = async (r: Laporan) => {
    if (isDownloading) return;
    setIsDownloading(true);

    try {
      // 1. Tarik Data Nyata SQLite sesuai Modul!
      const realDatabaseData = await getLaporanPDFData(r.type);

      const imgData = await fetch('/logo.png').then(res => res.blob()).then(blob => new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
      }));

    const doc = new jsPDF();
    
    // Header Background Header (Warna Tema RS Efarina Biru Muda)
    doc.setFillColor(14, 165, 233); // Warna SkyBlue-500
    doc.rect(0, 0, 210, 28, 'F');
    doc.addImage(imgData, 'PNG', 14, 4, 20, 20);
    
    // Tipe Tulisan Putih di Header
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('RUMAH SAKIT EFARINA KARAWANG', 105, 14, { align: 'center' });
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Jl. Syech Quro No. 1, RT/RW 1/1, Desa Telagamulya, Kec. Telagasari, Karawang, Jawa Barat 41381', 105, 20, { align: 'center' });
    
    // Sub-header Laporan
    doc.setTextColor(51, 65, 85); // Slate-700
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`DOKUMEN RESMI HRD: ${r.type.toUpperCase()}`, 105, 40, { align: 'center' });
    
    // Membingkai informasi dasar menggunakan AutoTable (Cantik!)
    autoTable(doc, {
      startY: 48,
      head: [['Keterangan', 'Rincian Dokumen']],
      body: [
        ['ID Arsip Sistem', r.id],
        ['Judul Dokumen', r.title],
        ['Modul Relasi', r.type],
        ['Tanggal / Waktu Rilis', r.date],
        ['Otoritas Pencetak', 'Sistem Administrasi HRD (Admin)']
      ],
      theme: 'grid',
      headStyles: { fillColor: [56, 189, 248], textColor: 255, halign: 'center' },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50 },
        1: { cellWidth: 100 }
      },
      styles: { fontSize: 9, cellPadding: 4 }
    });
    
    // Eksekutif Summary (Ringkasan Laporan HRD)
    const finalY = (doc as any).lastAutoTable.finalY || 100;
    
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text('A. RINGKASAN EKSEKUTIF (EXECUTIVE SUMMARY)', 14, finalY + 12);
    
    let tableHead: string[] = [];
    let tableBody: string[][] = [];
    let summaryData: string[][] = [];

    if (r.type === 'Kehadiran') {
        const hadirCount = realDatabaseData.filter((d:any) => d.status.includes('Hadir')).length;
        const lambatCount = realDatabaseData.filter((d:any) => d.status.includes('Terlambat')).length;
        const izinCount = realDatabaseData.filter((d:any) => d.status.includes('Izin')).length;

        summaryData = [
          ['Total Rekod Presensi', `${realDatabaseData.length} Catatan`],
          ['Tingkat Kehadiran Normal', `${hadirCount} Karyawan`],
          ['Tingkat Keterlambatan', `${lambatCount} Karyawan`],
          ['Tingkat Izin/Sakit', `${izinCount} Karyawan`]
        ];
        tableHead = ['Tanggal', 'Nama Karyawan', 'Scan Masuk', 'Scan Keluar', 'Status Kedisiplinan'];
        tableBody = realDatabaseData.map((d: any) => [d.date, d.name, d.timeIn, d.timeOut, d.status]);
    } else if (r.type === 'Keuangan') {
        const totalGaji = realDatabaseData.reduce((acc:number, d:any) => acc + Number(d.gajiPokok), 0);
        const totalTunjangan = realDatabaseData.reduce((acc:number, d:any) => acc + Number(d.tunjanganJabatan) + Number(d.insentifMedis), 0);
        const totalPotongan = realDatabaseData.reduce((acc:number, d:any) => acc + Number(d.potonganBPJS) + Number(d.pajak), 0);

        summaryData = [
          ['Total Slip Terbit', `${realDatabaseData.length} Slip Gaji`],
          ['Akumulasi Gaji Pokok', `Rp ${totalGaji.toLocaleString('id-ID')}`],
          ['Akumulasi Tunjangan/Insentif', `Rp ${totalTunjangan.toLocaleString('id-ID')}`],
          ['Akumulasi Potongan Pajak', `Rp ${totalPotongan.toLocaleString('id-ID')}`]
        ];
        tableHead = ['No Slip', 'Nama Pegawai', 'Jabatan', 'Total Pendapatan', 'Take Home Pay'];
        tableBody = realDatabaseData.map((d: any) => {
            const pendapatan = Number(d.gajiPokok) + Number(d.tunjanganJabatan) + Number(d.insentifMedis);
            const thp = pendapatan - (Number(d.potonganBPJS) + Number(d.pajak));
            return [d.slipId, d.name, d.role, `Rp ${pendapatan.toLocaleString('id-ID')}`, `Rp ${thp.toLocaleString('id-ID')}`];
        });
    } else if (r.type === 'Administrasi') {
        const aktif = realDatabaseData.filter((d:any) => d.status === 'Aktif').length;
        const nonAktif = realDatabaseData.length - aktif;
        summaryData = [
          ['Total Populasi Karyawan', `${realDatabaseData.length} Orang`],
          ['Karyawan Status Aktif', `${aktif} Orang`],
          ['Karyawan Non-Aktif / Cuti', `${nonAktif} Orang`],
          ['Terakhir Diperbarui Pada', new Date().toLocaleDateString('id-ID')]
        ];
        tableHead = ['ID Karyawan', 'Nama Lengkap', 'Unit Departemen', 'Status Kontrak'];
        tableBody = realDatabaseData.map((d: any) => [d.employeeId, d.name, d.department, d.status]);
    } else if (r.type === 'Evaluasi') {
        const disetujui = realDatabaseData.filter((d:any) => d.status === 'Disetujui').length;
        const pending = realDatabaseData.filter((d:any) => d.status === 'Menunggu').length;
        summaryData = [
          ['Total Pengajuan Cuti', `${realDatabaseData.length} Pengajuan`],
          ['Cuti Disetujui (Approved)', `${disetujui} Pengajuan`],
          ['Cuti Menunggu (Pending)', `${pending} Pengajuan`],
          ['Rasio Persetujuan', realDatabaseData.length > 0 ? `${Math.round((disetujui/realDatabaseData.length)*100)}%` : '0%']
        ];
        tableHead = ['Pemohon', 'Divisi Tugas', 'Tgl Mulai', 'Durasi Cuti', 'Keputusan HRD'];
        tableBody = realDatabaseData.map((d: any) => [d.name, d.division, d.startDate, `${d.durationDays} Hari`, d.status]);
    }

    if (summaryData.length > 0) {
      autoTable(doc, {
        startY: finalY + 16,
        body: summaryData,
        theme: 'plain',
        bodyStyles: { fontSize: 8.5, textColor: [71, 85, 105] },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 60 },
          1: { cellWidth: 100 }
        },
        margin: { bottom: 0 }
      });
    }

    const tableY = (doc as any).lastAutoTable.finalY || finalY + 15;

    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text('B. RINCIAN DATA INDUK', 14, tableY + 12);

    if (tableBody.length === 0) {
       tableBody = [['-', 'Tidak ada rekapan data tersedia untuk modul ini', '-', '-', '-']];
    }
    
    autoTable(doc, {
      startY: tableY + 16,
      head: [tableHead],
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [56, 189, 248], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: { fontSize: 8, cellPadding: 3, lineColor: [226, 232, 240], lineWidth: 0.1 }
    });
    
    let secondFinalY = (doc as any).lastAutoTable.finalY || 200;
    
    // Tanda tangan jangan sampai kepotong kalau terlalu bawah
    if (secondFinalY > 240) {
      doc.addPage();
      secondFinalY = 20;
    }

    // Area Tanda Tangan Footer
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('Karawang, .............................', 140, secondFinalY + 20);
    doc.text('Mengetahui,', 140, secondFinalY + 25);
    doc.text('Kepala Dept. HRD', 140, secondFinalY + 45);
    doc.line(140, secondFinalY + 47, 185, secondFinalY + 47);
    
    // Eksekusi Unduh
    doc.save(`${r.title.replace(/ /g, '_')}_[${r.type}]_RSEfarina.pdf`);
    } catch(e) {
      alert("Gagal merangkum data PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleNavigation = (type: string) => {
    if (type === 'Kehadiran') router.push('/presensi');
    else if (type === 'Keuangan') router.push('/penggajian');
    else router.push('/karyawan');
  };

  const handleOpenAdd = () => {
    const today = new Date();
    const dateStr = today.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    setFormData({ id: `REP-0${data.length + 1}`, title: '', type: 'Kehadiran', date: dateStr });
    setIsModalOpen(true);
  };

  const handleDelete = async (r: Laporan) => {
    if (window.confirm(`Hapus Arsip Laporan: "${r.title}"?\nTindakan ini tidak dapat dikembalikan.`)) {
      if (r.dbId) await deleteLaporan(r.dbId);
      setData(data.filter(item => item.id !== r.id));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const dbPayload = {
        slipId: formData.id,
        title: formData.title,
        type: formData.type,
        date: formData.date
    };
    const saved = await createLaporan(dbPayload);
    setData([{ ...formData, dbId: saved.id }, ...data]);
    setIsModalOpen(false);
  };

  return (
    <>
      <section className={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 className={styles.cardTitle} style={{ margin: 0 }}>Arsip Laporan HRD</h2>
          <button 
            onClick={handleOpenAdd}
            style={{ padding: '10px 16px', background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'transform 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
            Buat Laporan Baru
          </button>
        </div>
        
        {q && (
          <div style={{ marginBottom: '20px', color: '#38bdf8', fontSize: '0.9rem' }}>
            Menampilkan laporan untuk filter: <strong>"{searchParams.get('q')}"</strong>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {isLoading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Menghubungkan ke SQLite dan membangun ulang dokumen...</div>
          ) : filtered.length > 0 ? filtered.map((r) => (
            <div key={r.id} style={{ 
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
              padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', 
              background: 'rgba(255,255,255,0.02)', transition: 'background 0.3s'
            }}>
              <div>
                <div style={{ fontWeight: 600, color: '#f8fafc', marginBottom: '6px', fontSize: '1.05rem' }}>{r.title}</div>
                <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem', color: '#94a3b8' }}>
                  <span>ID: {r.id}</span>
                  <span>•</span>
                  <span>Tipe: {r.type}</span>
                  <span>•</span>
                  <span>Dibuat: {r.date}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => handleNavigation(r.type)}
                  title={`Lihat sumber data modul ${r.type}`}
                  style={{ 
                    padding: '10px 16px', background: 'rgba(255, 255, 255, 0.05)', color: '#f8fafc', 
                    border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', cursor: 'pointer',
                    fontWeight: 500, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                >
                  Sumber Modul
                </button>
                <button 
                  onClick={() => handleDownload(r)}
                  style={{ 
                    padding: '10px 16px', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', 
                    border: '1px solid rgba(56, 189, 248, 0.2)', borderRadius: '8px', cursor: 'pointer',
                    fontWeight: 500, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(56, 189, 248, 0.1)'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  {isDownloading ? 'Mengekstrak Data DB...' : 'G-PDF / Database'}
                </button>
                <button 
                  onClick={() => handleDelete(r)}
                  title="Hapus Laporan"
                  style={{ 
                    padding: '10px', background: 'rgba(248, 113, 113, 0.1)', color: '#f87171', 
                    border: '1px solid rgba(248, 113, 113, 0.2)', borderRadius: '8px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(248, 113, 113, 0.2)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'rgba(248, 113, 113, 0.1)'}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
              </div>
            </div>
          )) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              Tidak ada dokumen laporan yang ditemukan.
            </div>
          )}
        </div>
      </section>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflowY: 'auto', maxHeight: '90vh' }}>
            <h3 style={{ margin: '0 0 24px 0', fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc' }}>
              Generate Dokumen Laporan
            </h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Judul Laporan</label>
                <input required type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} placeholder="Cth: Laporan Q2 2026" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>Jenis Modul Data</label>
                <select required value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255,255,255,0.1)', color: '#f8fafc', boxSizing: 'border-box', outline: 'none' }} onFocus={(e) => e.target.style.borderColor = '#38bdf8'} onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}>
                  <option value="Kehadiran">Kehadiran (Presensi)</option>
                  <option value="Keuangan">Keuangan (Penggajian)</option>
                  <option value="Administrasi">Administrasi (Karyawan)</option>
                  <option value="Evaluasi">Evaluasi Kinerja</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>Batal</button>
                <button type="submit" style={{ padding: '10px 16px', background: '#38bdf8', border: 'none', color: '#0f172a', fontWeight: 600, borderRadius: '8px', cursor: 'pointer', transition: 'transform 0.1s' }} onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.96)'} onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}>Buat Laporan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function LaporanPage() {
  return (
    <Suspense fallback={<div className={styles.card}>Memuat dokumen...</div>}>
      <LaporanContent />
    </Suspense>
  );
}
